import { resources } from "../../content/resources.mjs";
const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{...headers,...extra}});
const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,"0")).join("");
const cookie=request=>request.headers.get("Cookie")?.match(/(?:^|;\s*)resource_session=([a-f0-9]{64})(?:;|$)/)?.[1];
const urls=()=>Object.fromEntries(resources.map(r=>[r.slug,r.links?r.links.map(l=>l.url):[r.url]]));
let schemaReady;
async function setup(db){
 if(!schemaReady)schemaReady=db.batch([
 db.prepare("CREATE TABLE IF NOT EXISTS library_sessions (token TEXT PRIMARY KEY, email TEXT NOT NULL, expires INTEGER NOT NULL)"),
 db.prepare("CREATE TABLE IF NOT EXISTS library_subscribers (email TEXT PRIMARY KEY, consent INTEGER NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP)"),
 db.prepare("CREATE TABLE IF NOT EXISTS library_events (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, resource TEXT NOT NULL DEFAULT '', visitor TEXT NOT NULL, source TEXT NOT NULL DEFAULT 'direct', created_at TEXT DEFAULT CURRENT_TIMESTAMP)"),
 db.prepare("CREATE INDEX IF NOT EXISTS library_events_date ON library_events(created_at,kind,resource)")
 ]).catch(e=>{schemaReady=null;throw e});
 await schemaReady;
}
const same=request=>request.headers.get("Origin")===new URL(request.url).origin;
const safeSource=s=>typeof s==="string"?s.toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,32)||"direct":"direct";
const visitor=v=>typeof v==="string"&&/^[a-zA-Z0-9-]{8,64}$/.test(v)?v:"unknown";
async function session(request,db){
 const token=cookie(request);if(!token)return null;
 return db.prepare("SELECT email FROM library_sessions WHERE token=? AND expires>?").bind(await hash(token),Date.now()).first();
}
export async function onRequestGet({request,env}){
 try{const db=env.RESOURCE_EMAILS;await setup(db);const s=await session(request,db);return json(s?{unlocked:true,resources:urls()}:{unlocked:false});}catch{return json({error:"Library unavailable. Please try again."},503);}
}
export async function onRequestPost({request,env}){
 if(!same(request))return json({error:"Open the library first."},403);
 try{
 const d=await request.json();const db=env.RESOURCE_EMAILS;await setup(db);
 if(d.action==="logout"){
 const token=cookie(request);if(token)await db.prepare("DELETE FROM library_sessions WHERE token=?").bind(await hash(token)).run();
 return json({ok:true},200,{"Set-Cookie":"resource_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"});
 }
 if(d.action==="unlock"){
 const email=typeof d.email==="string"?d.email.trim().toLowerCase():"";
 if(email.length>254||!/^([^\s@]+)@([^\s@.]+\.)+[^\s@.]+$/.test(email))return json({error:"Enter a valid email address."},400);
 const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,"0")).join("");
 const slug=resources.some(r=>r.slug===d.resource)?d.resource:"library";
 await db.batch([
 db.prepare("INSERT INTO library_sessions(token,email,expires) VALUES(?,?,?)").bind(await hash(token),email,Date.now()+90*86400000),
 db.prepare("INSERT INTO library_subscribers(email,consent) VALUES(?,?) ON CONFLICT(email) DO UPDATE SET consent=excluded.consent").bind(email,d.consent===true?1:0),
 db.prepare("INSERT INTO resource_unlocks(resource,email) VALUES(?,?) ON CONFLICT(resource,email) DO NOTHING").bind(slug,email),
 db.prepare("INSERT INTO library_events(kind,resource,visitor,source) VALUES('unlock',?,?,?)").bind(slug,visitor(d.visitor),safeSource(d.source))
 ]);
 return json({unlocked:true,resources:urls()},200,{"Set-Cookie":"resource_session="+token+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=7776000"});
 }
 if(d.action==="event"){
 const kind=d.kind;const slug=resources.some(r=>r.slug===d.resource)?d.resource:"";
 if(!["visit","click","video","save"].includes(kind)||(kind!=="visit"&&!slug))return json({error:"Invalid event"},400);
 if(kind==="click"){
 const s=await session(request,db);if(!s)return json({error:"Unlock first"},401);
 await db.prepare("INSERT INTO resource_unlocks(resource,email) VALUES(?,?) ON CONFLICT(resource,email) DO NOTHING").bind(slug,s.email).run();
 }
 await db.prepare("INSERT INTO library_events(kind,resource,visitor,source) VALUES(?,?,?,?)").bind(kind,slug,visitor(d.visitor),safeSource(d.source)).run();return json({ok:true});
 }
 return json({error:"Unknown action"},400);
 }catch{return json({error:"Could not complete this request. Try again."},503);}
}
