# Azora Solutions — Master SEO, AEO, GEO & Local SEO Execution Roadmap

**Created:** 2026-12-01  
**Status:** Phases 0–3 Complete (Research & Planning) — **Awaiting Approval Before Website Restructuring**

---

## 1. Strategic Priorities & Decisions Needed Before Phase 4+

Before modifying live HTML, JS, redirects, and content, the following decisions need confirmation:

1. **Pricing Standardization (Critical):**
   - `index.html` lists Website Plans as **$375 / $475 / $599 per month**.
   - `plans.html`, `services.html`, `about.html`, `get-a-quote.html`, `data.js`, and `chat.mjs` list **$99 / $185 / $249 per month**.
   - **Recommendation:** Standardize everywhere on **$99 / $185 / $249** (since 5 of 6 pages + chatbot + quote engine already use those numbers), OR update all pages to the higher enterprise rates if intended.
2. **Unverified Marketing Statistics (Phase 13):**
   - `index.html`: `"500+ Digital Systems Delivered"`, `"99.9% Infrastructure Uptime"`, `"Top 3 Rank"`, `"+148% Growth"`, `"reducing manual booking overhead by 80%"`, `"top-3 placement across 12 high-intent search terms"`, `"3.4x surge in qualified inbound commercial quote requests"`.
   - `client-success.html`: Existing 6 POS case studies must be replaced.
   - **Recommendation:** Replace unverified numeric guarantees with honest architectural metrics, real verified client figures (if provided), or clearly labeled **Solution Blueprints / Target Outcomes** rather than fabricated client claims.
3. **Architecture & CSS Constraint Clarification:**
   - The repo is **Static HTML + Netlify Functions + Supabase** (not Laravel/PHP).
   - Existing pages load **Tailwind CSS Play CDN** (`cdn.tailwindcss.com`). To strictly follow *"preserve existing design/layout"* AND *"avoid unnecessary Tailwind / use Bootstrap 5.3 + scoped CSS for new elements"*, we recommend keeping existing page CSS intact while scoping any **newly added** service pages, comparison blocks, or AEO FAQ sections using clean scoped CSS (or Bootstrap 5.3 grid where added) without introducing new Tailwind builds.
4. **URL & Redirect Plan Approval:**
   - `301` redirect `/hardware` & `/hardware/` -> `/services` (remove POS catalog completely).
   - `301` redirect `/plans-services` -> `/plans`.
   - `301` redirect `/quote` -> `/get-a-quote`.
   - Enforce trailing-slash normalization (`301` `/slug/` -> `/slug`).
   - Remove stale `*/index.html` duplicate subdirectories so only one canonical HTML file exists per route.

---

## 2. Controlled Implementation Phases (Post-Approval)

### Phase A — POS Purge, Redirects & Duplicate Cleanup (Critical)
- Decommission `/hardware`, remove POS products from `data.js`, `imgdata.js` (`641 KB` bloat removal!), `catalog-sync.js`, `404.html`, `success.html`.
- Clean POS & `"Pakistan"` mentions from `index.html`, `services.html`, `plans.html`, `about.html`, `client-success.html`, `get-a-quote.html`.
- Configure `301` redirects in `_redirects` / `netlify.toml` and remove stale `*/index.html` duplicates.
- Update `sitemap.xml` and `robots.txt` + add `noindex, nofollow` to `/dashboard`, `/admin-inventory`, `/success`, `/404`.

### Phase B — Google Favicon, Brand Logo & Image SEO (Phase 5)
- Generate high-resolution square favicon PNGs (`48×48`, `96×96`, `180×180`, `favicon.ico`), official `512×512` Organization logo, and `1200×630` Open Graph banner under `/assets/img/brand/`.
- Convert card images to optimized WebP (with JPG fallback), add explicit `width` & `height` attributes, descriptive filenames & alt text, and create `image-sitemap` entries in `sitemap.xml`.

### Phase C — On-Page Metadata, Schema & Dedicated Service Pages (Phases 4, 7, 8, 9, 10)
- Apply exact approved titles, descriptions, H1-H3 hierarchy, and contextual internal links from `PAGE-METADATA-MAP.md`.
- Implement clean, validated JSON-LD (`Organization`, `WebSite`, `LocalBusiness`/`ProfessionalService` with verified Morrisville NC NAP, `Service`, `BreadcrumbList`, and eligible `FAQPage`).
- Create the 6 dedicated service landing pages (`/services/ai-front-office`, `/services/custom-software`, `/services/website-development`, `/services/local-seo`, `/services/digital-growth`, `/services/technical-support`) + `/morrisville-nc` local Triangle hub + `/resources/` blog hub.
- Add question-based AEO answer sections, comparison tables, and optional `/llms.txt` discovery file.

### Phase D — Analytics Readiness, Content Clusters & Validation (Phases 11–16)
- Add clean placeholder/ready slots or configured IDs for GA4, GSC, Bing Webmaster Tools, Microsoft Clarity (pending user property IDs).
- Publish first batch of Cluster A–D evergreen articles (`CONTENT-STRATEGY.md`).
- Validate all HTML, JSON-LD, XML sitemap, `robots.txt`, links, forms, chatbot, animations, desktop & mobile responsiveness, and deliver `IMPLEMENTATION-REPORT.md` + 30/60/90-day off-page & GBP checklist.
