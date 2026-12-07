# Deploying to Cloudflare Pages

The site is plain HTML plus a small build step (`build.mjs`). The build turns Markdown in `content/` into `/blog`, the posts, `/work-with-me`, `/products` and `/disclosure`, and writes `rss.xml` and `sitemap.xml`. Everything goes into `dist/`.

## Current setup (live since 2026-10-23)

- **Pages project:** `himanshufr`, connected to GitHub. Every push to `main` deploys. Preview URL: `himanshufr.pages.dev`.
- **Domain:** `himanshufr.me` is on Cloudflare nameservers (`carrera` and `konnor`.ns.cloudflare.com), set at Namecheap. DNS records:
  - `@` and `www` CNAME `himanshufr.pages.dev`, proxied
  - `aimpact` and `flow` CNAME to their Vercel addresses, DNS only (they stay on Vercel)
  - `yuno` CNAME `yuno-888.pages.dev`, DNS only
- **Redirect rule:** `www.himanshufr.me/*` redirects with a 301 to `himanshufr.me/*`. The canonical address is the bare domain.
- **Web Analytics:** on for the zone, auto-installed. No code needed.
- **Still to do:** after 2026-10-25, once every DNS cache has picked up Cloudflare, remove `himanshufr.me` and `www` from the *portfolio* project in Vercel and delete `vercel.json`. Leave the aimpact and flow projects alone.

The steps below are how this was set up. Keep them for reference or for a rebuild.

## Local

```bash
npm install          # once: installs marked
npm run build        # writes dist/
npm run preview      # build, then serve dist/ the way Cloudflare does: http://localhost:8788
npm run dev          # old preview of the repo root (no blog pages)
```

`npm run preview` runs `wrangler pages dev`. It honours `_redirects` and `_headers` and needs no Cloudflare account.

Always deploy by pushing to git, so Cloudflare builds from a clean clone. Never upload a local `dist/` (`wrangler pages deploy`). `build.mjs` only copies the files listed in `PUBLIC`, but a clean clone is the second safeguard.

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | from `.node-version` (24) |

## Steps (dashboard)

Do these in order. Nothing breaks if you stop half-way.

1. **Commit and push** all of this work to `main` as **one commit**. A partial commit would ship the new nav links without the pages they point to.
   1. Make sure the asset-hash hook is on: `git config core.hooksPath` should print `.githooks`.
   2. After committing, check that the `styles.css?v=` value changed in both `index.html` and `zh.html`.
   3. Vercel also builds this push, because `vercel.json` now runs `npm run build` and serves `dist/`. That should put `/blog` and `/work-with-me` live on the current site straight away. This hasn't been tested on Vercel yet, so open `himanshufr.me/blog` and `/work-with-me` after the push to confirm.
   4. `/go/*` links work only on Cloudflare.
2. **Create a Cloudflare account** at dash.cloudflare.com (free plan).
3. **Create the Pages project:**
   1. Go to **Workers & Pages**, then **Create application**, then the **Pages** tab, then **Import an existing Git repository**.
   2. Authorize GitHub and pick this repo, then **Begin setup**.
   3. Fill in the table above, then **Save and Deploy**.
4. **Check the preview.** Open `https://<project>.pages.dev` and confirm all of these work:
   - `/`, `/zh`, `/blog`, a post, `/work-with-me`, `/products`, `/disclosure`, `/rss.xml`, `/sitemap.xml`
   - `/go/cloudflare`, which should redirect to cloudflare.com
5. **Move DNS for himanshufr.me to Cloudflare:**
   1. In the dashboard, choose **Add a domain**, enter `himanshufr.me`, and pick the Free plan.
   2. Cloudflare scans your existing records. **Check this list before you change nameservers:**
      - [ ] `aimpact` CNAME `cname.vercel-dns.com`, set to **DNS only** (grey cloud)
      - [ ] `flow` CNAME `cname.vercel-dns.com`, **DNS only**
      - [ ] `yuno` CNAME `cname.vercel-dns.com`, **DNS only**
      - [ ] Any MX and TXT records (email, domain verification) from your current DNS
   3. At your domain registrar, change the nameservers to the two that Cloudflare shows you. The change usually takes effect within an hour, but can take up to 24 hours.
6. **Attach the domain:**
   1. Go to **Workers & Pages**, open your project, then **Custom domains**, then **Set up a custom domain**.
   2. Add `himanshufr.me`. Cloudflare replaces the old Vercel record for you.
   3. Add `www.himanshufr.me` too if you use it.
7. **Analytics.** In the Pages project, open **Metrics** and enable **Web Analytics**. It's cookieless and needs no code. The old `/_vercel/insights` tag has already been removed from both pages.
8. **Retire the portfolio on Vercel.** Once himanshufr.me serves from Cloudflare, remove the domain from the *portfolio* Vercel project, or delete that project. Leave the aimpact, flow and yuno projects alone.

## Day-to-day

- **New post:** add `content/blog/<slug>.md` and push. The front matter looks like this:
  ```
  ---
  title: Post title
  description: One sentence for search results and RSS.
  date: 2026-10-22
  tags: [websites, automation]
  draft: false
  ---
  ```
  The URL becomes `/blog/<slug>`. A bad or missing `date`, `title` or `description` fails the build on purpose.
- **Affiliate link:**
  1. Add a line to `_redirects`: `/go/<tool>  <affiliate URL>  302`.
  2. Link to `/go/<tool>` in a post. The build adds `rel="sponsored nofollow"` to it.
  3. Say near the top of the post that it contains affiliate links.
  4. Unknown `/go/*` links redirect to `/blog`.
- **Newsletter:** pick a provider (Buttondown, Kit, beehiiv). Replace the `<p class="newsletter__soon">` placeholder in three places: `index.html`, `zh.html` and the `NEWSLETTER` string in `build.mjs`.
- **Booking link:** in `content/pages/work-with-me.md`, swap the `mailto:` button for your Cal.com or Calendly URL.

## Known gaps

- Cloudflare's `_headers` matches paths only, so the year-long cache on `styles.css?v=…`, `script.js?v=…`, `demos.js?v=…` and `fonts/fonts.css?v=…` from `vercel.json` can't be ported. Those files fall back to Cloudflare's default cache, which revalidates each time and stays correct. Fonts and images keep their year-long immutable cache.
- `vercel.json` stays in place as a bridge until step 8. Delete it after the cutover.

## Video resources

Add an entry to `content/resources.mjs` and deploy through GitHub. Share
`https://himanshufr.me/resources#<slug>` to jump directly to its resource card.
The destination is returned after the email and resource are saved.

The Pages production environment uses a D1 binding named `RESOURCE_EMAILS`
for the `himanshufr-resource-emails` database. Initialize a new database with
`resource-emails.sql` before binding it. Resource requests can be viewed in the
database's Cloudflare dashboard. Filter by the `resource` column for a specific video.

### Resource library rollout
- The library retains all /resources#slug links; Zorcha should use these with ?utm_source=instagram&utm_medium=dm BEFORE the hash.
- New tables are created idempotently by /api/library using the existing RESOURCE_EMAILS D1 binding.
- Configure RESOURCE_ANALYTICS_KEY as a strong encrypted secret in the Pages production environment before accessing /resource-analytics. Never commit the key. The route itself is public HTML; analytics data is protected by the API secret.
- Email access is remembered for 90 days via a hashed server-side session. Marketing consent is optional and separate.
- No weekly digest is sent yet. Later: choose an email provider, implement opt-in export/unsubscribe sync and approve campaign.
- Catalog metadata: content/resource-meta.mjs. Extract real covers via scripts/resource-thumbnail.sh SLUG FINAL_MP4 [SECONDS]. Update verified reel URLs after publishing; review covers in batches of 10.
- Run `node scripts/check-resources.mjs` monthly to review HTTP health and GitHub repository stats. Rate limits / blocked requests are unknown rather than deleted repositories. Review pricing and offers manually. Add verified date to metadata as checked:"YYYY-MM-DD".
