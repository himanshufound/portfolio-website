import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs";
const code=fs.readFileSync(new URL("../attribution.js",import.meta.url),"utf8");
function context(href,referrer,storage){
 const c={URL,location:{href},document:{referrer},sessionStorage:storage};
 vm.runInNewContext(code,c);return c.portfolioAttribution;
}
test("attribution preserves source across same-tab navigation, respects paid and avoids raw identifiers",()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const site="https://preview.example";
 const first=context(site+"/blog","https://www.google.co.uk/search?q=private",storage);
 assert.equal(first.current(),"google-search-referral");
 assert.equal(context(site+"/resources",site+"/blog",storage).current(),"google-search-referral");
 assert.equal(context(site+"/resources?utm_source=google&gclid=secret","",storage).current(),"paid-search");
 assert.equal(context(site+"/resources?utm_source=person@example.com","",storage).current(),"other-campaign");
 assert.equal(context(site+"/resources","https://github.com/owner/repo",storage).current(),"github");
 assert.equal(context(site+"/resources","https://evil.example/?instagram.com",storage).current(),"external-referral");
 assert.deepEqual([...map.values()],["external-referral"]);
});
test("blocked storage still classifies directly",()=>{
 const denied={getItem(){throw Error()},setItem(){throw Error()}};
 assert.equal(context("https://preview.example/resources","https://www.bing.com/search",denied).current(),"bing-search-referral");
 assert.equal(context("https://preview.example/resources","",denied).current(),"direct");
});
