import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
test("editorial drafts stay out of the public build and internal links resolve",()=>{
 const sitemap=fs.readFileSync("dist/sitemap.xml","utf8");
 const rss=fs.readFileSync("dist/rss.xml","utf8");
 for(const filename of fs.readdirSync("content/blog").filter(f=>f.endsWith(".md"))){
  const text=fs.readFileSync(path.join("content/blog",filename),"utf8");
  if(!/^draft: true$/m.test(text))continue;
  const slug=filename.replace(/\.md$/,"");
  assert.ok(!fs.existsSync("dist/blog/"+slug+".html"));
  assert.ok(!sitemap.includes("/blog/"+slug+"</loc>"));
  assert.ok(!rss.includes("/blog/"+slug+"</link>"));
  for(const [,url] of text.matchAll(/\]\((\/(?!\/)[^)]+)\)/g)){
   const p=url.split(/[?#]/)[0];
   assert.ok(fs.existsSync(p==="/"?"dist/index.html":"dist"+p+".html")||fs.existsSync("dist"+p),"Missing internal target "+url);
  }
 }
});
