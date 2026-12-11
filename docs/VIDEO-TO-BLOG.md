# Video-to-blog workflow

Run this handoff after the video studio's research, production and QA are complete. Do not automatically publish an unreviewed article. A reel can produce a blog article, a resource landing page, both, or neither.

## 1. Decide whether a post is worthwhile

- What specific problem will a search visitor be trying to solve?
- Can this article answer that question without requiring a video or email signup?
- Does the site already answer the same question? Expand or update an existing page rather than creating a competing duplicate.
- A resource detail page describes the specific tool and where to obtain it. A blog article adds a distinct explanation, tutorial, original example or comparison.

If the only available information is a one-line announcement or promotional claim, leave the topic unpublished until it has enough research.

## 2. Reuse existing verified research

Collect the approved video script, repository or product documentation, tested instructions, sample inputs and outputs, and approved screenshots. Use the original sources to verify claims and commands. Do not copy the narration verbatim, invent experience, fabricate benchmark results or expose private information. Label any illustrative numbers.

Do not disclose gated downloads in public copy. Preserve the resource page's existing email-unlock flow. Attribute affiliate links and sponsored material.

## 3. Draft in the site's format

Create `content/blog/<descriptive-slug>.md` with the following front matter. The build creates the H1 based on the title, so start the article itself with prose rather than another H1.

```markdown
---
title: A clear title naming the actual reader task
description: A specific description of the problem and what the article helps the reader do.
date: YYYY-MM-DD
tags: [AI coding, developer workflow]
draft: true
---

Answer the main question directly.

## Prerequisites

## Steps or methodology

## How to check the result

## Limitations and troubleshooting

Link to a relevant existing resource, other article or case study.
```

Use the actual intended publication date. Include sources and real screenshots if relevant. Use descriptive alternative text for screenshots; don't use decorative stock images as evidence.

## 4. Quality gate

- [ ] The article offers a complete, distinct answer, rather than a copied script.
- [ ] Title, description, slug and headings describe that answer naturally.
- [ ] Product claims, commands and links match verified current documentation.
- [ ] Results are reproducible or accurately qualified.
- [ ] Relevant internal links point to existing pages; gated data remains gated.
- [ ] No personal, private, confidential or credential information is exposed.
- [ ] Human review of the article and approval before changing draft to false.

## 5. Build and release

In a clean checkout of the current deployed source, change `draft: true` to `draft: false` only after review. Run `npm run build` and any current SEO validator. Check the generated page, internal links, unique canonical, sitemap entry and RSS entry. Preview the finished page before deployment.

## 6. Learn from measured performance

When Search Console is connected, check search queries, clicks, impressions and indexing status. Compare resource link clicks or unlocks when trustworthy analytics data is available. Update useful pages that attract relevant impressions; do not mass-produce more articles based on a single ranking result.

## Run card

- Video and approved script:
- Searcher's question:
- New or existing URL:
- Related resource URL:
- Source documentation:
- Tested evidence and limitations:
- Approved screenshots:
- Reviewer and date:
- Build status:
- Publication status:
