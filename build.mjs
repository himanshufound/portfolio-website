// Builds the deployable site into dist/: copies the static site as-is, then renders
// Markdown from content/ into /blog, /blog/<slug>, /work-with-me, /products, /disclosure,
// plus rss.xml and sitemap.xml. Run: npm run build
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { marked } from "marked";
import { resourceMeta } from "./content/resource-meta.mjs";
import { resources } from "./content/resources.mjs";

const SITE = "https://himanshufr.me";
const AUTHOR = "Himanshu Rawat";
const OUT = "dist";

// The only repo-root entries that get published. An allowlist, so private or scratch files
// dropped in the folder (invoices, notes, CSVs) never reach dist/. Add new public files here.
const PUBLIC = [
  "index.html", "zh.html", "styles.css", "script.js", "demos.js", "motion.js", "attribution.js", "prose.css",
  "work-with-me.css", "work-with-me.js", "resources.css", "resources.js", "resource-analytics.js", "resource-analytics.css",
  "favicon.svg", "apple-touch-icon.png", "resume.pdf", "robots.txt", "llms.txt", "_redirects", "_headers",
  "fonts", "images",
];

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const hash = (f) => createHash("sha1").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
const fmtDate = (d) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
// Last commit date (YYYY-MM-DD) of a source file, for sitemap <lastmod> and dateModified.
// Undefined for uncommitted files, so the sitemap never claims a date it can't back up.
// CI (Cloudflare Pages) clones shallow, which would stamp every file with the tip's date:
// fetch full history first, and if that fails, report no dates at all rather than wrong ones.
const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
let historyOk = true;
try {
  if (git("rev-parse", "--is-shallow-repository") === "true") git("fetch", "--unshallow", "--quiet");
} catch {
  historyOk = false;
}
const gitDate = (file) => {
  if (!historyOk) return undefined;
  try {
    return git("log", "-1", "--format=%cs", "--", file) || undefined;
  } catch {
    return undefined;
  }
};
const latest = (...dates) => dates.filter(Boolean).sort().at(-1);
// JSON-LD inside <script>: escape "<" so a "</script>" in a title can't close the tag.
const ldJson = (data) => JSON.stringify(data, null, 2).replaceAll("<", "\\u003c");
// The Person node lives on the home page; other pages point at it by @id.
const PERSON = { "@type": "Person", "@id": `${SITE}/#person`, name: AUTHOR, url: `${SITE}/` };
const breadcrumbs = (trail) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, urlPath], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: SITE + urlPath,
  })),
});
// Affiliate links go through /go/<tool> (see _redirects) and must be marked as paid links.
const sponsor = (html) => html.replaceAll('<a href="/go/', '<a rel="sponsored nofollow" href="/go/');

// Minimal front matter: `key: value` lines between --- fences; `tags: [a, b]` or `tags: a, b`.
function parse(file) {
  const src = fs.readFileSync(file, "utf8");
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing --- front matter ---`);
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i < 1) continue;
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  for (const k of ["title", "description"]) if (!meta[k]) throw new Error(`${file}: front matter needs "${k}"`);
  meta.tags = (meta.tags || "").replace(/^\[|\]$/g, "").split(",").map((t) => t.trim()).filter(Boolean);
  meta.draft = meta.draft === "true";
  meta.noindex = meta.noindex === "true";
  // .html pages are hand-built markup: used as-is, not run through Markdown
  return { meta, html: sponsor(file.endsWith(".html") ? m[2] : marked.parse(m[2])) };
}

const NEWSLETTER = `
      <!-- NEWSLETTER (Kit form 10085622). Copy lives here, in zh.html and in build.mjs NEWSLETTER. -->
      <section class="newsletter" id="newsletter" aria-labelledby="newsletter-heading">
        <p class="section-tag">newsletter</p>
        <h2 id="newsletter-heading" class="newsletter__title">Real projects built with AI coding tools.</h2>
        <p class="newsletter__copy">One email a week. No spam, unsubscribe any time.</p>
        <form class="newsletter__form" action="https://app.kit.com/forms/10085622/subscriptions" method="post">
          <label for="newsletter-email" class="visually-hidden">Email address</label>
          <input id="newsletter-email" class="newsletter__input" type="email" name="email_address" required placeholder="you@example.com" autocomplete="email" />
          <button class="btn btn--primary" type="submit">Subscribe</button>
        </form>
      </section>`;

const v = {
  fonts: hash("fonts/fonts.css"),
  styles: hash("styles.css"),
  prose: hash("prose.css"),
  motion: hash("motion.js"),
  attribution: hash("attribution.js"),
};

const NAV = [
  ["/#work", "work"],
  ["/blog", "blog"],
  ["/resources", "resources"],
  ["/work-with-me", "work with me"],
];

// `assets` names a root-level <name>.css / <name>.js pair that only this page loads.
// `jsonld` is a list of schema.org objects; `noindex` keeps thin pages out of search.
function layout({ title, description, urlPath, body, type = "website", assets, mainClass = "page", jsonld = [], noindex = false }) {
  const url = SITE + urlPath;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#1a1418" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${url}" />${noindex ? '\n    <meta name="robots" content="noindex, follow" />' : ""}
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="${AUTHOR}" />
    <meta property="og:image" content="${SITE}/images/og.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="alternate" type="application/rss+xml" title="${AUTHOR} — blog" href="${SITE}/rss.xml" />
    <link rel="preload" href="/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/fonts/fonts.css?v=${v.fonts}" />
    <link rel="stylesheet" href="/styles.css?v=${v.styles}" />
    <link rel="stylesheet" href="/prose.css?v=${v.prose}" />${
      assets ? `\n    <link rel="stylesheet" href="/${assets}.css?v=${hash(`${assets}.css`)}" />` : ""
    }
    <script src="/attribution.js?v=${v.attribution}" defer></script>
    <script src="/motion.js?v=${v.motion}" defer></script>${
      assets ? `\n    <script src="/${assets}.js?v=${hash(`${assets}.js`)}" defer></script>` : ""
    }
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />${jsonld
      .map((d) => `\n    <script type="application/ld+json">\n${ldJson(d)}\n    </script>`)
      .join("")}
  </head>
  <body>
    <div class="grain" aria-hidden="true"></div>
    <header class="nav">
      <a href="/" class="nav__mark" aria-label="Home">
        <span class="nav__mark-glyph">花</span>
        <span class="nav__mark-name">himanshu</span>
      </a>
      <nav class="nav__links" aria-label="Primary">
${NAV.map(([href, label]) => `        <a href="${href}"${href === urlPath ? ' aria-current="page"' : ""}>${label}</a>`).join("\n")}
      </nav>
    </header>
    <main class="${mainClass}">
${body}
      <footer class="site-foot">
        <a href="/projects">projects</a>
        <a href="/blog">blog</a>
        <a href="/resources">resources</a>
        <a href="/work-with-me">work with me</a>
        <a href="/products">products</a>
        <a href="/disclosure">disclosure &amp; privacy</a>
        <a href="/rss.xml">rss</a>
      </footer>
    </main>
  </body>
</html>
`;
}

// 1. Copy the static site.
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
for (const name of PUBLIC) {
  fs.cpSync(name, path.join(OUT, name), {
    recursive: true,
    filter: (src) => path.basename(src) !== ".DS_Store",
  });
}
const write = (rel, html) => {
  fs.mkdirSync(path.dirname(path.join(OUT, rel)), { recursive: true });
  fs.writeFileSync(path.join(OUT, rel), html);
};

// 2. Blog posts -> dist/blog/<slug>.html, served at /blog/<slug>.
const posts = fs
  .readdirSync("content/blog")
  .filter((f) => f.endsWith(".md"))
  .map((f) => {
    const { meta, html } = parse(`content/blog/${f}`);
    const date = new Date(meta.date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date) || isNaN(date)) {
      throw new Error(`content/blog/${f}: date must be YYYY-MM-DD, got "${meta.date}"`);
    }
    const slug = f.replace(/\.md$/, "");
    const iso = meta.date;
    return { ...meta, date, iso, modified: latest(iso, gitDate(`content/blog/${f}`)), html, slug };
  })
  .filter((p) => !p.draft)
  .sort((a, b) => b.date - a.date);

const tagList = (tags) =>
  tags.length ? `<ul class="tags">${tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "";

for (const p of posts) {
  write(
    `blog/${p.slug}.html`,
    layout({
      title: `${p.title} — ${AUTHOR}`,
      description: p.description,
      urlPath: `/blog/${p.slug}`,
      type: "article",
      jsonld: [
        {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: p.title,
          description: p.description,
          datePublished: p.iso,
          dateModified: p.modified,
          author: PERSON,
          publisher: PERSON,
          image: `${SITE}/images/og.jpg`,
          mainEntityOfPage: `${SITE}/blog/${p.slug}`,
          inLanguage: "en",
          ...(p.tags.length && { keywords: p.tags.join(", ") }),
        },
        breadcrumbs([["Home", "/"], ["Blog", "/blog"], [p.title, `/blog/${p.slug}`]]),
      ],
      body: `      <article class="post">
        <p class="section-tag"><a href="/blog">blog</a> &middot; <time datetime="${p.date.toISOString().slice(0, 10)}">${fmtDate(p.date)}</time></p>
        <h1 class="page__title">${esc(p.title)}</h1>
        ${tagList(p.tags)}
        <div class="prose">
${p.html}
        </div>
      </article>
${NEWSLETTER}`,
    }),
  );
}

write(
  "blog.html",
  layout({
    title: `AI Coding & Automation Blog — ${AUTHOR}`,
    description: "Practical tutorials on Claude Code, AI agents, automation and building useful web products, written by Himanshu Rawat.",
    urlPath: "/blog",
    jsonld: [breadcrumbs([["Home", "/"], ["Blog", "/blog"]])],
    body: `      <header>
        <p class="section-tag">blog</p>
        <h1 class="page__title">Notes from building in public.</h1>
        <div class="prose"><p>Practical guides for using AI coding tools, developing useful products and automating work. I write about how systems work, what to check before you run them and what to do when something breaks.</p><p>Looking for the tools featured in my videos? Browse the <a href="/resources">AI resource library</a>, or explore my <a href="/projects">project case studies</a> for examples of product development.</p></div>
      </header>
      <ul class="post-list">
${posts
  .map(
    (p) => `        <li>
          <a href="/blog/${p.slug}">
            <time datetime="${p.date.toISOString().slice(0, 10)}">${fmtDate(p.date)}</time>
            <span class="post-list__title">${esc(p.title)}</span>
            <span class="post-list__desc">${esc(p.description)}</span>
          </a>
          ${tagList(p.tags)}
        </li>`,
  )
  .join("\n")}
      </ul>
${NEWSLETTER}`,
  }),
);

// 3. Standalone pages -> dist/<slug>.html, served at /<slug>.
const pages = fs
  .readdirSync("content/pages")
  .filter((f) => /\.(md|html)$/.test(f))
  .map((f) => ({ f, slug: f.replace(/\.(md|html)$/, ""), ...parse(`content/pages/${f}`) }));
for (const { f, slug, meta, html } of pages) {
  if (f.endsWith(".html")) {
    write(
      `${slug}.html`,
      layout({
        title: `${meta.title} — ${AUTHOR}`,
        description: meta.description,
        urlPath: `/${slug}`,
        noindex: meta.noindex,
        body: html,
        jsonld: slug === "work-with-me" ? [{ "@context": "https://schema.org", "@type": "Service", name: meta.title, description: meta.description, serviceType: "AI automation and custom web design", provider: PERSON, url: SITE + "/work-with-me" }, breadcrumbs([["Home", "/"], ["Work with me", "/work-with-me"]])] : [],
        assets: slug,
        mainClass: slug,
      }),
    );
    continue;
  }
  write(
    `${slug}.html`,
    layout({
      title: `${meta.title} — ${AUTHOR}`,
      description: meta.description,
      urlPath: `/${slug}`,
      noindex: meta.noindex,
      body: `      <article class="post">
        <p class="section-tag">${esc(meta.tag || slug.replaceAll("-", " "))}</p>
        <h1 class="page__title">${esc(meta.heading || meta.title)}</h1>
        <div class="prose">
${html}
        </div>
      </article>${meta.newsletter === "true" ? NEWSLETTER : ""}`,
    }),
  );
}

// 3a. Project case studies -> /projects/<slug>. Markdown and metadata stay in one source file.
const readCollection = (directory) => fs.existsSync(directory)
  ? fs.readdirSync(directory).filter(f => f.endsWith(".md")).sort().map(f => ({
    file: `${directory}/${f}`, slug: f.replace(/\.md$/, ""), ...parse(`${directory}/${f}`),
  })).filter(p => !p.meta.draft)
  : [];
const projects = readCollection("content/projects");
for (const {slug, meta, html} of projects) {
  const urlPath = `/projects/${slug}`;
  write(`projects/${slug}.html`, layout({
    title: `${meta.title} — ${AUTHOR}`, description: meta.description, urlPath, noindex: meta.noindex,
    jsonld: [breadcrumbs([["Home", "/"], ["Projects", "/projects"], [meta.title, urlPath]])],
    body: `<article class="post"><p class="section-tag"><a href="/projects">projects</a> &middot; case study</p>
      <h1 class="page__title">${esc(meta.heading || meta.title)}</h1>
      <div class="prose">${html}<p><a href="/projects">More project case studies</a> &middot; <a href="/work-with-me">Work with me</a></p></div></article>`,
  }));
}
write("projects.html", layout({
  title: `AI Product & Web Development Case Studies — ${AUTHOR}`,
  description: "Explore AI product development, web projects and hackathon work by Himanshu Rawat, including the problems, approaches and lessons behind each project.",
  urlPath: "/projects",
  jsonld: [breadcrumbs([["Home", "/"], ["Projects", "/projects"]])],
  body: `<header><p class="section-tag">projects</p><h1 class="page__title">Projects and case studies.</h1>
    <div class="prose"><p>A closer look at the ideas, constraints and work behind the projects in my portfolio. Each case study explains what the project aims to solve, how it was approached and what can be learned from it.</p></div></header>
    <ul class="post-list">${projects.filter(p => !p.meta.noindex).map(p => `<li><a href="/projects/${esc(p.slug)}"><span class="post-list__title">${esc(p.meta.title)}</span><span class="post-list__desc">${esc(p.meta.description)}</span></a></li>`).join("")}</ul>
    <div class="prose"><p><a href="/#work">Back to the portfolio</a> &middot; <a href="/work-with-me">Work with me</a></p></div>`,
}));

// 3b. Only resources with an authored, reviewed guide receive a search landing page.
// The gated catalog destinations are intentionally never included in public HTML.
const resourceGuides = readCollection("content/resource-guides").filter(p => !p.meta.noindex);
const resourcesBySlug = new Map(resources.map(r => [r.slug, r]));
for (const guide of resourceGuides) {
  if (!resourcesBySlug.has(guide.slug)) throw new Error(`Unknown resource guide slug: ${guide.slug}`);
}
const guideBySlug = new Map(resourceGuides.map(guide => [guide.slug, guide]));
for (const {slug, meta, html} of resourceGuides) {
  const r = resourcesBySlug.get(slug);
  const m = resourceMeta[slug] || {};
  const urlPath = `/resources/${slug}`;
  const imagePath = `images/resources/${slug}.jpg`;
  const cover = fs.existsSync(imagePath) ? `<figure><img src="/${imagePath}" alt="Cover from the ${esc(r.title)} video" width="360" height="640" loading="lazy" decoding="async"><figcaption>Resource video cover</figcaption></figure>` : "";
  const relatedPost = {skills:"reduce-ai-coding-token-usage", "claude-wrapped":"understand-ai-coding-usage", wifi:"diagnose-slow-wifi-with-ai"}[slug];
  const relatedArticle = posts.find(p => p.slug === relatedPost);
  const related = resourceGuides.filter(p => p.slug !== slug && (resourceMeta[p.slug]?.categories || []).some(c => (m.categories || []).includes(c))).slice(0, 3);
  write(`resources/${slug}.html`, layout({
    title: `${meta.title} — ${AUTHOR}`, description: meta.description, urlPath, type: "article",
    jsonld: [{ "@context": "https://schema.org", "@type": "Article", headline: meta.title, description: meta.description, author: PERSON, mainEntityOfPage: SITE + urlPath, inLanguage: "en" }, breadcrumbs([["Home", "/"], ["Resources", "/resources"], [meta.title, urlPath]])],
    body: `<article class="post"><p class="section-tag"><a href="/resources">resources</a> &middot; ${esc(r.type)}</p>
      <h1 class="page__title">${esc(meta.heading || meta.title)}</h1>
      <div class="prose"><p>By <a href="/">Himanshu Rawat</a></p>${cover}${html}
      ${m.affiliate ? '<p>Affiliate disclosure: I may earn a commission if you use the resource link.</p>' : ''}
      <h2>Get the resource</h2><p>The links featured in the video are available in the library. If you have already unlocked your access, the same library session applies.</p>
      <p><a class="btn btn--primary" href="/resources#${esc(slug)}">Open resource in library &rarr;</a></p>
      ${related.length ? `<h2>Related resources</h2><ul>${related.map(p => `<li><a href="/resources/${esc(p.slug)}">${esc(p.meta.title)}</a></li>`).join("")}</ul>` : ""}
      <p><a href="/resources">Browse all AI resources</a> &middot; <a href="/blog">Read AI tutorials</a></p>
      ${relatedArticle ? `<p>Further reading: <a href="/blog/${esc(relatedArticle.slug)}">${esc(relatedArticle.title)}</a></p>` : ""}
      </div></article>`,
  }));
}

const resourceCards = resources.map((r, i) => {
  const m = resourceMeta[r.slug] || {};
  const cover = fs.existsSync(`images/resources/${r.slug}.jpg`) ? `/images/resources/${r.slug}.jpg?v=${hash(`images/resources/${r.slug}.jpg`)}` : "";
  const videos = Object.entries(m.videos || {});
  const image = cover ? `<img src="${cover}" alt="Frame from ${esc(r.title)}" width="360" height="640" loading="lazy" decoding="async">` : `<div class="cover-fallback"><span>${esc(r.type)}</span><strong>${esc(r.title)}</strong></div>`;
  const links = r.links || [{label:r.linkLabel}];
  return `<article class="resource-card" id="${esc(r.slug)}" data-date="${esc(m.date || "")}" data-categories="${esc((m.categories || ["Other"]).join("|"))}" data-price="${esc(m.price || "Check provider")}" data-search="${esc([r.title,r.description,r.type,m.keywords,...(m.categories||[]),...links.map(l=>l.label)].join(" "))}" data-order="${i}">
  <div class="resource-cover">${videos.length ? `<a class="watch-cover" href="${esc(videos[0][1])}" target="_blank" rel="noopener noreferrer">${image}<span class="watch-label">Watch video ↗</span></a>` : image}<button class="save-resource" type="button" aria-pressed="false" aria-label="Save ${esc(r.title)}"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 4h12v16l-6-4-6 4z"/></svg></button></div>
  <div class="resource-body"><div class="resource-meta"><span>${esc((m.categories||["Other"])[0])}</span><span>${esc(m.price||"Check provider")}</span></div>
  <h2>${guideBySlug.has(r.slug) ? `<a href="/resources/${esc(r.slug)}">${esc(r.title)}</a>` : esc(r.title)}</h2><p class="resource-description">${esc(r.description)}</p>
  <p class="resource-detail">${esc(r.type)}${m.date ? ` · ${fmtDate(new Date(m.date))}` : ""}${m.checked ? ` · Checked ${esc(m.checked)}` : ""}</p>
  <div class="video-links">${videos.map(([name,url])=>`<a class="video-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`).join("")}</div>
  <div class="resource-actions"><button class="unlock-resource" type="button">Get resource <span>↗</span></button><button class="share-resource" type="button" aria-label="Copy link to ${esc(r.title)}" title="Copy resource link">Copy link</button></div>
  <div class="resource-links" hidden>${links.map(({label})=>`<a class="resource-link" target="_blank" rel="noopener noreferrer${m.affiliate?" sponsored nofollow":""}">${esc(label)} ↗</a>`).join("")}</div>
  <p class="resource-status" role="status"></p></div></article>`;
}).join("\n");
const categories = [...new Set(Object.values(resourceMeta).flatMap(m=>m.categories))].sort();
const prices = [...new Set(Object.values(resourceMeta).map(m=>m.price))].sort();
write("resources.html", layout({
 title: `Free AI Tools, Claude Code Skills & Prompts — ${AUTHOR}`, description:"Discover curated AI tools, Claude Code skills, prompts, GitHub projects and automation tutorials from Himanshu Rawat’s videos.", urlPath:"/resources", assets:"resources", mainClass:"page resource-library",
 body:`<header class="library-intro"><div><h1>Good tools.<br><em>Better workflows.</em></h1><p>The code, prompts and tools from my videos. Find something useful, save it, and build with it.</p></div><div class="library-index"><strong>${resources.length}</strong><span>resources, and counting.</span></div></header>
 <section class="access-panel" aria-labelledby="access-heading"><div><h2 id="access-heading">One email. The whole library.</h2><p id="access-copy">Unlock all resources with one email. No account or password.</p></div><form id="library-unlock" method="post" action="/api/library"><label for="library-email">Email address</label><div class="email-row"><input id="library-email" name="email" type="email" autocomplete="email" inputmode="email" spellcheck="false" required maxlength="254" placeholder="you@example.com"><button class="primary-action" type="submit">Unlock all ↗</button></div><p class="fine-print">Your email is used to remember access. <a href="/disclosure">Privacy details</a>.</p></form><button type="button" id="forget-email" hidden>Change email / lock library</button><p id="access-status" role="status"></p></section>
 <section class="trending-section" aria-labelledby="trending-heading" hidden><div class="section-heading"><h2 id="trending-heading">Trending this week</h2><span>Based on real resource clicks</span></div><div id="trending-list" class="trending-list"><p>Popularity data will appear as people discover the library.</p></div></section>
 <section class="catalog" aria-labelledby="catalog-heading"><div class="section-heading"><h2 id="catalog-heading">Explore the library</h2><button type="button" id="saved-filter" aria-pressed="false">Saved <span id="saved-count">0</span></button></div>
 <div class="collections"><span>Collections</span><button type="button" data-collection="Claude Code">Claude Code essentials</button><button type="button" data-collection="AI Agents">Agent starter kit</button><button type="button" data-collection="Video &amp; Animation">Video creator tools</button></div><div class="catalog-controls"><label class="search-control"><span>Search resources</span><input id="resource-search" type="search" placeholder="Try Claude, agents, Wi-Fi…"></label><label>Sort by<select id="resource-sort"><option value="latest">Latest</option><option value="oldest">Oldest</option><option value="az">A–Z</option><option value="za">Z–A</option><option value="popular">Most popular</option></select></label><label>Pricing<select id="resource-price"><option value="">All pricing</option>${prices.map(p=>`<option>${esc(p)}</option>`).join("")}</select></label></div>
 <div class="category-list" aria-label="Categories"><button type="button" data-category="" aria-pressed="true">All</button>${categories.map(c=>`<button type="button" data-category="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("")}</div>
 <div class="result-line"><p id="result-count" aria-live="polite"></p><button id="clear-filters" type="button">Clear filters</button></div>
 <div class="resources-list">${resourceCards}</div><p id="empty-results" hidden>No resources match. Try another search or clear filters.</p><noscript><p>Enable JavaScript to search and unlock resources.</p></noscript></section>`
}));
write("resource-analytics.html",layout({title:"Resource analytics",description:"Private resource performance dashboard",urlPath:"/resource-analytics",assets:"resource-analytics",mainClass:"page resource-library",noindex:true,body:`<header class="library-intro"><div><h1>Resource analytics.</h1><p>See which videos and resources lead to meaningful actions.</p></div></header><form id="analytics-login" method="post" class="access-panel"><label for="analytics-key">Private analytics access key</label><input id="analytics-key" type="password" required autocomplete="current-password"><button class="primary-action">View analytics</button><p id="analytics-status" role="status"></p></form><section id="analytics-data" hidden><div class="section-heading"><h2>Performance</h2><label>Period <select id="analytics-period"><option value="7">7 days</option><option value="30" selected>30 days</option><option value="90">90 days</option></select></label></div><div id="analytics-metrics" class="metrics"></div><h2>Daily activity</h2><div id="analytics-chart"></div><h2>Resource performance</h2><div class="analytics-table"><table><thead><tr><th>Resource</th><th>Unlocks</th><th>Clicks</th><th>Video clicks</th></tr></thead><tbody id="analytics-rows"></tbody></table></div><h2>Traffic sources</h2><div id="analytics-sources"></div></section>`}));
// A 404.html makes Cloudflare Pages (and Vercel) return a real 404 for unknown paths,
// instead of serving the home page with a 200.
write(
  "404.html",
  layout({
    title: `Page not found — ${AUTHOR}`,
    description: "This page doesn't exist.",
    urlPath: "/404",
    noindex: true,
    body: `      <article class="post">
        <p class="section-tag">404</p>
        <h1 class="page__title">This page doesn&rsquo;t exist.</h1>
        <div class="prose">
          <p>Try the <a href="/">home page</a>, the <a href="/blog">blog</a>, or <a href="/work-with-me">work with me</a>.</p>
        </div>
      </article>`,
  }),
);

// 4. RSS + sitemap.
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${AUTHOR} — blog</title>
    <link>${SITE}/blog</link>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Notes on building fast websites, small AI automations, and the tools behind them.</description>
    <language>en</language>
${posts
  .map(
    (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE}/blog/${p.slug}</link>
      <guid>${SITE}/blog/${p.slug}</guid>
      <pubDate>${p.date.toUTCString()}</pubDate>
      <description>${esc(p.description)}</description>
${p.tags.map((t) => `      <category>${esc(t)}</category>`).join("\n")}
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;
write("rss.xml", rss);

// [path, lastmod]. Noindexed pages stay out: a sitemap should list only pages meant to rank.
// Third item: images on that page, for Google Images discovery (image:loc is the only tag Google still reads).
const HERO_IMAGES = ["hero-canton", "hero-mountains", "hero-r8"].map((n) => `${SITE}/images/${n}.jpg`);
const urls = [
  ["/", gitDate("index.html"), HERO_IMAGES],
  ["/zh", gitDate("zh.html"), HERO_IMAGES],
  ["/blog", latest(...posts.map((p) => p.modified))],
  ["/resources", latest(gitDate("content/resources.mjs"), ...resourceGuides.map(p => gitDate(p.file)))],
  ["/projects", latest(...projects.map(p => gitDate(p.file)))],
  ...projects.filter(p => !p.meta.noindex).map(p => [`/projects/${p.slug}`, gitDate(p.file)]),
  ...resourceGuides.map(p => [`/resources/${p.slug}`, gitDate(p.file)]),
  ...pages.filter((p) => !p.meta.noindex).map((p) => [`/${p.slug}`, gitDate(`content/pages/${p.f}`)]),
  ...posts.map((p) => [`/blog/${p.slug}`, p.modified]),
];
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    ([u, lastmod, imgs = []]) =>
      `  <url>\n    <loc>${SITE}${u}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}${imgs
        .map((i) => `    <image:image><image:loc>${i}</image:loc></image:image>\n`)
        .join("")}  </url>`,
  )
  .join("\n")}
</urlset>
`,
);

console.log(`built ${OUT}/: ${posts.length} post(s), ${pages.length} page(s), rss.xml, sitemap.xml`);
