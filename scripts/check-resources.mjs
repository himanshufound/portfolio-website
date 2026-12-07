// Run monthly. No AI usage; reports, never rewrites unverifiable claims.
import {resources} from "../content/resources.mjs";
const result=[];
for(const r of resources) for(const link of r.links||[{url:r.url}]){
 const u=new URL(link.url,"https://himanshufr.me");
 try{
 const response=await fetch(u,{method:"GET",redirect:"follow",signal:AbortSignal.timeout(12000),headers:{"User-Agent":"himanshufr-resource-check/1.0"}});
 const row={slug:r.slug,url:u.href,status:response.status,checked:new Date().toISOString().slice(0,10)};
 const repo=u.hostname==="github.com"&&u.pathname.split("/").filter(Boolean).slice(0,2);
 if(repo?.length===2){try{const api=await fetch("https://api.github.com/repos/"+repo.join("/"),{headers:{"User-Agent":"himanshufr-resource-check"},signal:AbortSignal.timeout(10000)});if(api.ok){const d=await api.json();row.github={stars:d.stargazers_count,language:d.language,updated:d.pushed_at,archived:d.archived}}}catch{}}
 result.push(row);
 }catch(e){result.push({slug:r.slug,url:u.href,error:String(e.message)})}
}
console.log(JSON.stringify(result,null,2));
