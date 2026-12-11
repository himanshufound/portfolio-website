// Local-only HTTP preview: actual Pages handlers, isolated SQLite adapter, no live service.
import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {DatabaseSync} from "node:sqlite";
import fs from "node:fs";
import {onRequestGet,onRequestPost} from "../functions/api/library.js";
import {onRequestGet as trending} from "../functions/api/library-trending.js";
import {onRequestGet as analytics} from "../functions/api/library-analytics.js";
import {resources} from "../content/resources.mjs";
test("isolated HTTP preview: pages, gate, session, referrals and analytics",async()=>{
 const db=new DatabaseSync(":memory:");
 db.exec("CREATE TABLE resource_unlocks(resource TEXT,email TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(resource,email))");
 const D1={prepare(sql){let args=[];const x={bind(...p){args=p;return x},async run(){db.prepare(sql).run(...args)},async first(){return db.prepare(sql).get(...args)},async all(){return {results:db.prepare(sql).all(...args)}}};return x},async batch(qs){for(const q of qs)await q.run()}};
 const env={RESOURCE_EMAILS:D1,RESOURCE_ANALYTICS_KEY:"preview-only"};
 let origin;
 const server=createServer(async(req,res)=>{
  try{
   const chunks=[];for await(const c of req)chunks.push(c);
   const request=new Request(origin+req.url,{method:req.method,headers:req.headers,...(req.method==="POST"?{body:Buffer.concat(chunks)}:{})});
   const pathname=new URL(request.url).pathname;
   let reply;
   if(pathname==="/api/library")reply=await (req.method==="POST"?onRequestPost:onRequestGet)({env,request});
   else if(pathname==="/api/library-trending")reply=await trending({env,request});
   else if(pathname==="/api/library-analytics")reply=await analytics({env,request});
   else {
    const file=pathname==="/"?"dist/index.html":"dist"+pathname+(pathname.includes(".")?"":".html");
    reply=fs.existsSync(file)?new Response(fs.readFileSync(file),{status:200}):new Response("Not found",{status:404});
   }
   res.writeHead(reply.status,Object.fromEntries(reply.headers));
   res.end(Buffer.from(await reply.arrayBuffer()));
  }catch(e){res.writeHead(500);res.end(String(e))}
 });
 await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve)});
 origin="http://127.0.0.1:"+server.address().port;
 try{
  for(const url of ["/","/zh","/resources","/resources/agent-reach","/projects/slipstream","/resource-analytics","/attribution.js"])assert.equal((await fetch(origin+url)).status,200,url);
  const html=await(await fetch(origin+"/resources")).text();
  assert.match(html,/id="library-unlock"/);assert.match(html,/attribution\.js/);
  assert.ok(!html.includes(resources.find(r=>r.slug==="agent-reach").url),"gated link leaked");
  const home=await(await fetch(origin+"/")).text();assert.match(home,/instagram\.com\/himanshuinpublic/);
  const post=(body,cookie="",sourceOrigin=origin)=>fetch(origin+"/api/library",{method:"POST",headers:{Origin:sourceOrigin,Cookie:cookie,"Content-Type":"application/json"},body:JSON.stringify(body)});
  assert.deepEqual(await(await fetch(origin+"/api/library")).json(),{unlocked:false});
  assert.equal((await post({action:"unlock",email:"preview@example.invalid"},"","https://wrong.example")).status,403);
  await post({action:"event",kind:"visit",visitor:"preview-visitor",source:"google-search-referral"});
  const unlock=await post({action:"unlock",email:"preview@example.invalid",resource:"agent-reach",visitor:"preview-visitor",source:"google-search-referral"});
  assert.equal(unlock.status,200);
  const cookie=unlock.headers.get("set-cookie").split(";")[0];
  assert.match(unlock.headers.get("set-cookie"),/HttpOnly; Secure; SameSite=Lax/);
  assert.equal((await unlock.json()).resources["agent-reach"][0],resources.find(r=>r.slug==="agent-reach").url);
  assert.equal((await (await fetch(origin+"/api/library",{headers:{Cookie:cookie}})).json()).unlocked,true);
  assert.equal((await post({action:"event",kind:"click",resource:"agent-reach",visitor:"preview-visitor",source:"google-search-referral"},cookie)).status,200);
  assert.equal((await post({action:"event",kind:"click",resource:"agent-reach"})).status,401);
  assert.equal((await(await fetch(origin+"/api/library-trending")).json()).results[0].resource,"agent-reach");
  assert.equal((await fetch(origin+"/api/library-analytics")).status,401);
  const data=await(await fetch(origin+"/api/library-analytics",{headers:{Authorization:"Bearer preview-only"}})).json();
  assert.equal(data.summary.clicks,1);assert.equal(data.summary.unlock_visitors,1);
  assert.deepEqual(data.sources,[{source:"google-search-referral",visitors:1}]);assert.equal(data.subscribers,0);
  await post({action:"logout"},cookie);
  assert.deepEqual(await(await fetch(origin+"/api/library",{headers:{Cookie:cookie}})).json(),{unlocked:false});
 }finally{await new Promise(resolve=>server.close(resolve));db.close()}
});
