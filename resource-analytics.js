const $=s=>document.querySelector(s);
let key="";
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function render(d){
 $("#analytics-data").hidden=false;const m=$("#analytics-metrics");m.replaceChildren();
 const s=d.summary,vis=s.visitors||0;const metrics=[["Unique visitors",vis],["New unlock visitors",s.unlock_visitors||0],["Unlock conversion",vis?((s.unlock_visitors||0)/vis*100).toFixed(1)+"%":"—"],["Resource clicks",s.clicks||0],["Video clicks",s.videos||0],["Opt-in subscribers (all time)",d.subscribers],["Historical unique emails (all time)",d.historicalEmails]];
 for(const [label,n] of metrics){const box=el("div",undefined,"metric");box.append(el("strong",n),el("span",label));m.append(box)}
 const rows=$("#analytics-rows");rows.replaceChildren();for(const r of d.rows.sort((a,b)=>b.clicks-a.clicks)){const tr=el("tr");for(const v of [r.title,r.unlocks,r.clicks,r.videos])tr.append(el("td",v||0));rows.append(tr)}
 const chart=$("#analytics-chart");chart.replaceChildren();const max=Math.max(1,...d.daily.map(x=>x.visits+x.clicks));for(const day of d.daily){const row=el("div",undefined,"analytics-bar");const bar=el("div");bar.style.width=(day.visits+day.clicks)/max*100+"%";bar.title=day.visits+" visits, "+day.clicks+" clicks";row.append(el("span",day.day),bar,el("span",day.visits+day.clicks));chart.append(row)}if(!d.daily.length)chart.append(el("p","No activity yet."));
 const sources=$("#analytics-sources");sources.replaceChildren();for(const s of d.sources)sources.append(el("p",s.source+" · "+s.visitors+" visitors"));
}
async function load(){const status=$("#analytics-status");status.textContent="Loading…";try{const r=await fetch("/api/library-analytics?days="+$("#analytics-period").value,{headers:{Authorization:"Bearer "+key}});const d=await r.json();if(!r.ok)throw Error(d.error);render(d);status.textContent="Analytics loaded.";$("#analytics-key").value=""}catch(e){status.textContent=e.message;$("#analytics-data").hidden=true}}
$("#analytics-login").addEventListener("submit",e=>{e.preventDefault();key=$("#analytics-key").value;load()});$("#analytics-period").addEventListener("change",load);
