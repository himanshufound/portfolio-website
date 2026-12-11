// Coarse first-party attribution: never store raw URLs or campaign identifiers.
(function(root){
  "use strict";
  const key = "portfolio-traffic-source";
  const allowed = new Set(["instagram","youtube","github","linkedin","facebook","reddit","newsletter","google","bing","tiktok","x"]);
  const labels = new Set([...allowed,"paid-search","other-campaign","google-search-referral","bing-search-referral","duckduckgo-referral","external-referral","direct"]);
  function classify(href, referrer, prior) {
    const url = new URL(href);
    const q = url.searchParams;
    const campaign = (q.get("utm_source") || "").trim().toLowerCase();
    const medium = (q.get("utm_medium") || "").trim().toLowerCase();
    if (q.has("gclid") || q.has("msclkid") || q.has("gbraid") || q.has("wbraid") || /^(cpc|ppc|paidsearch|paid-search)$/.test(medium)) return "paid-search";
    if (campaign) return allowed.has(campaign) ? campaign : "other-campaign";
    let ref;
    try { if(referrer) ref = new URL(referrer); } catch {}
    if(ref && ref.origin !== url.origin) {
      const h=ref.hostname.toLowerCase();
      if(/^(?:www\.)?google\.(?:com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(h)) return "google-search-referral";
      if(/(^|\.)bing\.com$/.test(h)) return "bing-search-referral";
      if(/(^|\.)duckduckgo\.com$/.test(h)) return "duckduckgo-referral";
      for(const name of ["instagram","youtube","github","linkedin","facebook","reddit","tiktok"]) if(h===name+".com"||h.endsWith("."+name+".com")) return name;
      if(h==="youtu.be")return "youtube";
      if(h==="t.co"||h==="x.com"||h==="twitter.com")return "x";
      return "external-referral";
    }
    return labels.has(prior) ? prior : "direct";
  }
  function current() {
    let prior;
    try { prior=root.sessionStorage.getItem(key); } catch {}
    const source=classify(root.location.href,root.document.referrer,prior);
    try { root.sessionStorage.setItem(key,source); } catch {}
    return source;
  }
  root.portfolioAttribution={classify,current};
  if(root.location&&root.document) current();
})(globalThis);
