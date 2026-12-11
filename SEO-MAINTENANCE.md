# SEO maintenance

## Release gate
1. Run npm run build, npm run check:seo, and npm test.
2. Verify the live sitemap and new canonical pages after Cloudflare deploys from main.
3. Keep resource-download destinations out of static HTML; retain the existing library unlock API and consent flow.

## Search Console (one-time)
Connect the Google account with ownership of himanshufr.me at https://search.google.com/search-console, then link it to the existing OpenSEO project at https://app.openseo.so/p/fc9732c3-2208-4047-89f6-af6e17a3e5e5/search-performance. Submit https://himanshufr.me/sitemap.xml. Verify property access, indexing and sitemap status before interpreting data.

## Weekly (15 minutes)
- Review Search Console clicks, impressions, average position, indexed pages and queries; compare previous 28 days.
- Review existing library analytics for unlocks and resource clicks. The library now carries a coarse referrer/campaign label across pages within the browser tab. Search referrals are directional, not verified organic conversions; referrer data can be absent and campaign labels can override it.
- Select one useful tutorial based on actual questions or existing research; link it from related content.
- Recheck indexability and fix broken URLs; avoid changing well-performing titles without evidence.

## Backlinks
- Link relevant public tutorials from owned GitHub README files when the links genuinely explain the projects.
- Use the same portfolio URL and identity on GitHub, Instagram and LinkedIn.
- Request relevant university/hackathon or partner mentions only with owner approval; no paid link schemes.
- Track referring domain quality and landing pages rather than raw counts.
