// Validate generated, indexable pages before deployment. Run after npm run build.
import fs from "node:fs";
import path from "node:path";
const root = "dist";
const site = "https://himanshufr.me";
const sitemap = fs.readFileSync(path.join(root,"sitemap.xml"),"utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const errors=[], warnings=[];
const titles=new Map(), descriptions=new Map();
const fileFor = p => p==="/" ? path.join(root,"index.html") : path.join(root,p.slice(1)+".html");
const attr = (html, selector, name) => {
  const tag = [...html.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(m=>m[0]).find(t=>selector.test(t));
  return tag?.match(new RegExp("\\b"+name+"=(?:\"([^\"]*)\"|'([^']*)')","i"))?.slice(1).find(v=>v!==undefined) || "";
};
for(const url of urls){
  const p=new URL(url);
  if(p.origin!==site){errors.push("Unexpected sitemap origin: "+url);continue;}
  const file=fileFor(p.pathname);
  if(!fs.existsSync(file)){errors.push("Missing page: "+url);continue;}
  const html=fs.readFileSync(file,"utf8");
  const title=html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const desc=attr(html,/\bname=["']description["']/i,"content");
  const canonical=attr(html,/\brel=["']canonical["']/i,"href");
  const robots=attr(html,/\bname=["']robots["']/i,"content");
  if(!title)errors.push("Missing title: "+url);
  if(!desc)errors.push("Missing description: "+url);
  if(canonical!==url)errors.push("Canonical mismatch: "+url+" -> "+canonical);
  if(/\bnoindex\b/i.test(robots))errors.push("Noindex page in sitemap: "+url);
  if((html.match(/<h1\b/gi)||[]).length!==1)errors.push("Expected one H1: "+url);
  for(const [value,map,label] of [[title,titles,"title"],[desc,descriptions,"description"]]){
    if(value&&map.has(value))errors.push("Duplicate "+label+": "+url+" and "+map.get(value));
    if(value)map.set(value,url);
  }
  if(desc.length<70)warnings.push("Short description: "+url);
  for(const m of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)){
    const href=m[1].replaceAll("&amp;","&");
    if(!href.startsWith("/")||href.startsWith("//"))continue;
    const dest=new URL(href,site);
    if(dest.pathname.startsWith("/go/")||dest.pathname.startsWith("/api/"))continue;
    const actual=path.join(root,dest.pathname.slice(1));
    if(!fs.existsSync(fileFor(dest.pathname))&&!fs.existsSync(actual))errors.push("Broken link: "+url+" -> "+href);
  }
  for(const m of html.matchAll(/<img\b[^>]*>/gi))if(!/\balt\s*=/i.test(m[0]))warnings.push("Image missing alt attribute: "+url);
}
if(new Set(urls).size!==urls.length)errors.push("Duplicate sitemap URL");
for(const x of new Set(warnings))console.warn("WARN",x);
for(const x of new Set(errors))console.error("ERROR",x);
console.log("SEO check:",urls.length,"indexable sitemap pages,",errors.length,"errors,",warnings.length,"warnings");
if(errors.length)process.exitCode=1;
