import { resources } from "../../content/resources.mjs";
export async function onRequestGet({request,env}){
 const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
 const respond=(data,status=200)=>Response.json(data,{status,headers});
 const key=env.RESOURCE_ANALYTICS_KEY;
 if(!key)return respond({error:"Analytics key has not been configured."},503);
 const supplied=request.headers.get("Authorization")||"";
 const enc=new TextEncoder();const a=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(supplied)));const b=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode("Bearer "+key)));let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];if(diff)return respond({error:"Invalid access key."},401);
 const days=Number(new URL(request.url).searchParams.get("days"));const period=[7,30,90].includes(days)?days:30;
 const db=env.RESOURCE_EMAILS;const limit="-"+period+" days";
 try {
 const [summary,rows,daily,sources,subs,history]=await Promise.all([
 db.prepare("SELECT COUNT(DISTINCT CASE WHEN kind='visit' THEN visitor END) visitors, COUNT(DISTINCT CASE WHEN kind='unlock' AND visitor IN (SELECT visitor FROM library_events WHERE kind='visit' AND created_at>=datetime('now',?)) THEN visitor END) unlock_visitors, SUM(kind='click') clicks, SUM(kind='video') videos FROM library_events WHERE created_at>=datetime('now',?)").bind(limit,limit).first(),
 db.prepare("SELECT resource,SUM(kind='unlock') unlocks,SUM(kind='click') clicks,SUM(kind='video') videos FROM library_events WHERE created_at>=datetime('now',?) GROUP BY resource").bind(limit).all(),
 db.prepare("SELECT date(created_at) day, SUM(kind='visit') visits,SUM(kind='click') clicks FROM library_events WHERE created_at>=datetime('now',?) GROUP BY day ORDER BY day").bind(limit).all(),
 db.prepare("SELECT source,COUNT(DISTINCT visitor) visitors FROM library_events WHERE kind='visit' AND created_at>=datetime('now',?) GROUP BY source ORDER BY visitors DESC").bind(limit).all(),
 db.prepare("SELECT COUNT(*) subscribers FROM library_subscribers WHERE consent=1").first(),
 db.prepare("SELECT COUNT(DISTINCT email) historical_emails FROM resource_unlocks").first()
 ]);
 return respond({summary,subscribers:subs.subscribers,historicalEmails:history.historical_emails,rows:rows.results.map(r=>({...r,title:resources.find(x=>x.slug===r.resource)?.title||"Library"})),daily:daily.results,sources:sources.results});
 }catch{return respond({error:"Analytics will be available after the library records its first visit."},503);}
}
