const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const cards=$$(".resource-card"), byId=new Map(cards.map(c=>[c.id,c]));
let category="", savedOnly=false, unlocked=false, links={}, popular={};
function get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let saved=new Set(get("library-saved",[]));
let visitor=get("library-visitor",null)||crypto.randomUUID();put("library-visitor",visitor);
const query=new URLSearchParams(location.search);
const source=query.get("utm_source")||(()=>{try{return sessionStorage.getItem("portfolio-traffic-source")}catch{return null}})()||(/instagram/.test(document.referrer)?"instagram":/youtube/.test(document.referrer)?"youtube":"direct");
async function api(payload){const r=await fetch("/api/library",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,visitor,source})});const d=await r.json();if(!r.ok)throw Error(d.error||"Please try again.");return d}
function event(kind,resource=""){api({action:"event",kind,resource}).catch(()=>{})}
function update(){
 const q=$("#resource-search").value.toLowerCase().trim().split(/\s+/),price=$("#resource-price").value,sort=$("#resource-sort").value;
 const arr=[...cards].sort((a,b)=>sort==="az"?a.querySelector("h2").textContent.localeCompare(b.querySelector("h2").textContent):sort==="za"?b.querySelector("h2").textContent.localeCompare(a.querySelector("h2").textContent):sort==="oldest"?a.dataset.date.localeCompare(b.dataset.date)||b.dataset.order-a.dataset.order:sort==="popular"?(popular[b.id]||0)-(popular[a.id]||0)||a.dataset.order-b.dataset.order:b.dataset.date.localeCompare(a.dataset.date)||a.dataset.order-b.dataset.order);
 const active=document.activeElement;const list=$(".resources-list");const reordered=arr.some((c,i)=>list.children[i]!==c);let n=0;for(const c of arr){c.hidden=!(q.every(x=>c.dataset.search.toLowerCase().includes(x))&&(!category||c.dataset.categories.split("|").includes(category))&&(!price||c.dataset.price===price)&&(!savedOnly||saved.has(c.id)));if(!c.hidden)n++;if(reordered)list.append(c);c.querySelector(".save-resource").setAttribute("aria-pressed",saved.has(c.id))}
 if(reordered&&active?.isConnected&&!active.closest("[hidden]"))active.focus({preventScroll:true});$("#result-count").textContent=n+" of "+cards.length+" resources";$("#empty-results").hidden=n!==0;$("#saved-count").textContent=saved.size;
}
function clear(){category="";savedOnly=false;$("#resource-search").value="";$("#resource-price").value="";$("#saved-filter").setAttribute("aria-pressed","false");$$("[data-category]").forEach(x=>x.setAttribute("aria-pressed",String(!x.dataset.category)));update()}
$("#resource-search").addEventListener("input",update);$("#resource-sort").addEventListener("change",update);$("#resource-price").addEventListener("change",update);
$$("[data-category]").forEach(b=>b.addEventListener("click",()=>{category=b.dataset.category;$$("[data-category]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));update()}));
$$("[data-collection]").forEach(b=>b.addEventListener("click",()=>{$$("[data-category]").find(x=>x.dataset.category===b.dataset.collection)?.click();$("#catalog-heading").scrollIntoView({block:"start"})}));
$("#saved-filter").addEventListener("click",()=>{savedOnly=!savedOnly;$("#saved-filter").setAttribute("aria-pressed",String(savedOnly));update()});$("#clear-filters").addEventListener("click",clear);
let pending="";
function setAccess(data){unlocked=!!data.unlocked;links=data.resources||{};$("#library-unlock").hidden=unlocked;$("#forget-email").hidden=!unlocked;$("#access-heading").textContent=unlocked?"You're in. Make something good.":"One email. The whole library.";$("#access-copy").textContent=unlocked?"All resources are unlocked on this browser.":"Unlock all resources with one email. No account or password.";
 for(const c of cards){const anchors=[...c.querySelectorAll(".resource-link")],values=links[c.id]||[];anchors.forEach((a,i)=>{if(values[i])a.href=values[i];else a.removeAttribute("href")});c.querySelector(".resource-links").hidden=!unlocked;c.querySelector(".unlock-resource").hidden=unlocked;}
}
const form=$("#library-unlock"),email=$("#library-email"),status=$("#access-status");
try{email.value=localStorage.getItem("resource-email")||"";localStorage.removeItem("resource-email")}catch{}
form.addEventListener("submit",async e=>{e.preventDefault();const b=form.querySelector("button");b.disabled=true;status.textContent="Unlocking…";try{const d=await api({action:"unlock",email:email.value,resource:pending||location.hash.slice(1)});setAccess(d);status.textContent="All resources unlocked.";if(pending){byId.get(pending)?.scrollIntoView({block:"center"});byId.get(pending)?.querySelector(".resource-link")?.focus({preventScroll:true});pending=""}}catch(e){status.textContent=e.message}finally{b.disabled=false}});
$("#forget-email").addEventListener("click",async()=>{try{await api({action:"logout"});setAccess({});email.value="";form.reset();status.textContent="Library locked.";email.focus()}catch(e){status.textContent=e.message}});
for(const c of cards){
 c.querySelector(".save-resource").addEventListener("click",()=>{saved.has(c.id)?saved.delete(c.id):(saved.add(c.id),event("save",c.id));put("library-saved",[...saved]);update()});
 c.querySelector(".unlock-resource").addEventListener("click",()=>{pending=c.id;$("#library-unlock").scrollIntoView({block:"center"});email.focus({preventScroll:true})});
 c.querySelector(".share-resource").addEventListener("click",async()=>{const url=location.origin+"/resources#"+c.id;try{await navigator.clipboard.writeText(url);c.querySelector(".resource-status").textContent="Link copied."}catch{c.querySelector(".resource-status").textContent=url}});
 c.querySelectorAll(".resource-link").forEach(a=>a.addEventListener("click",()=>event("click",c.id)));
 c.querySelectorAll(".watch-cover,.video-link").forEach(a=>a.addEventListener("click",()=>event("video",c.id)));
}
function jump(){const c=byId.get(location.hash.slice(1));if(c){clear();c.scrollIntoView({block:"start"})}}
window.addEventListener("hashchange",jump);
update();if(location.hash)requestAnimationFrame(jump);
fetch("/api/library").then(r=>r.json()).then(d=>{if(d.unlocked)setAccess(d)}).catch(()=>{});
event("visit");
fetch("/api/library-trending").then(r=>r.json()).then(d=>{const rows=(d.results||[]).filter(x=>byId.has(x.resource));popular=Object.fromEntries(rows.map(r=>[r.resource,r.clicks]));if(rows.length){$(".trending-section").hidden=false;const list=$("#trending-list");list.replaceChildren();rows.slice(0,3).forEach((r,i)=>{const a=document.createElement("a");a.className="trend-item";a.href="#"+r.resource;const rank=document.createElement("strong");rank.textContent=String(i+1).padStart(2,"0");const t=document.createElement("span");t.textContent=byId.get(r.resource).querySelector("h2").textContent;const small=document.createElement("small");small.textContent=r.clicks+" unique clicks";t.append(small);a.append(rank,t);list.append(a)})}update()}).catch(()=>{});
