# Azora Solutions — Page-by-Page Metadata Map (Proposed for Approval)

**Standards Applied:**
- **Title Tag Length:** 50–62 characters (readable, keyword-frontloaded, brand at end, zero keyword stuffing).
- **Meta Description Length:** 135–158 characters (benefit-led, US/NC aligned, zero duplication across pages).
- **Canonicals:** Strict `https://azorasolution.com/<slug>` (no trailing slash on subpages, HTTPS only, `/` on homepage).
- **Robots:** Public indexable pages = `index, follow`; Utility/Admin/Thank-you/404 pages = `noindex, nofollow`.

---

## 1. Existing Pages — Metadata Migration Map

| Current URL | Status / Action | Proposed SEO Title (Length) | Proposed Meta Description (Length) | Canonical URL | Primary H1 | Primary Keyword |
|---|---|---|---|---|---|---|
| `/` | Keep & Rewrite | `Azora Solutions \| AI Automation, Custom Software & SEO Services` (62 ch) | `Azora Solutions helps US businesses streamline operations and grow with AI front office automation, custom software, web development, and local SEO.` (151 ch) | `https://azorasolution.com/` | `AI Automation, Custom Software & Organic Growth for US Businesses` *(or preserve layout length: `Practical Technology & Growth-Focused Services`)* | `AI automation custom software and SEO services` |
| `/services` | Keep & Rewrite | `Digital Technology Services \| AI, Software, Web & SEO \| Azora` (62 ch) | `Explore Azora Solutions' US digital services: AI front office automation, custom enterprise software, conversion websites, local SEO, and 24/7 support.` (151 ch) | `https://azorasolution.com/services` | `Digital Technology & Organic Growth Services` | `business technology and digital growth services` |
| `/plans` | Canonical Pricing | `Website Design & Local SEO Pricing Plans \| Azora Solutions` (58 ch) | `Compare transparent monthly website development and local SEO packages from Azora Solutions. Built for US small and growing businesses.` (137 ch) | `https://azorasolution.com/plans` | `Transparent Website & Local SEO Growth Plans` | `website design and local SEO pricing plans` |
| `/plans-services` | **301 -> `/plans`** | N/A (Redirect) | N/A | N/A | N/A | N/A |
| `/about` | Keep & Rewrite | `About Azora Solutions \| US AI, Software & SEO Partner in NC` (58 ch) | `Based in Morrisville, NC, Azora Solutions engineers AI front office workflows, custom business software, high-speed websites, and local SEO for US firms.` (153 ch) | `https://azorasolution.com/about` | `Engineering Practical AI, Software & Search Growth for Modern Businesses` | `about Azora Solutions Morrisville NC` |
| `/client-success` | Keep & Overhaul | `Client Success & Digital Growth Blueprints \| Azora Solutions` (59 ch) | `See how US businesses use Azora Solutions for AI lead automation, custom web architecture, and local search visibility to streamline operations.` (145 ch) | `https://azorasolution.com/client-success` | `Digital Deployments & Operational Growth Blueprints` | `AI automation and local SEO case studies` |
| `/get-a-quote` | Canonical Quote | `Request a Custom Proposal \| AI, Software & SEO \| Azora Solutions` (62 ch) | `Build a custom proposal for AI front office automation, custom software, website development, or local SEO services with Azora Solutions.` (138 ch) | `https://azorasolution.com/get-a-quote` | `Request Your Custom Digital Solution Proposal` | `request custom software web or SEO quote` |
| `/quote` | **301 -> `/get-a-quote`** | N/A (Redirect) | N/A | N/A | N/A | N/A |
| `/hardware` | **301 -> `/services`** | N/A (Decommissioned — remove from `sitemap.xml`) | N/A | N/A | N/A | N/A |
| `/success` | `noindex, nofollow` | `Proposal Request Received \| Azora Solutions` (43 ch) | `Thank you for requesting a custom digital technology proposal from Azora Solutions. Our Morrisville, NC team will review and follow up shortly.` (146 ch) | Omit or self-canonical + `noindex` | `Proposal Request Received` | Non-indexed utility |
| `/404` | `noindex, nofollow` | `Page Not Found \| Azora Solutions` (32 ch) | `The page you requested could not be found. Explore Azora Solutions' AI automation, custom software, website development, and local SEO services.` (146 ch) | None (`noindex`) | `Page Not Found` | Non-indexed utility |
| `/dashboard` | `noindex, nofollow` | `Azora Admin Command Center` (26 ch) | Internal lead management & operations console. | None (`noindex`) | `Admin Command Center` | Non-indexed admin |
| `/admin-inventory` | `noindex, nofollow` | `Admin Service Portal \| Azora Solutions` (39 ch) | Internal administration portal for Azora Solutions. | None (`noindex`) | `Access Restricted` | Non-indexed admin |

---

## 2. Proposed New Dedicated Architecture Pages (Subject to Approval)

| Proposed URL | SEO Title | Meta Description | Canonical | Primary H1 | Primary Keyword |
|---|---|---|---|---|---|
| `/services/ai-front-office` | `AI Front Office & Receptionist Automation \| Azora Solutions` (59 ch) | `Automate 24/7 customer inquiries, appointment scheduling, and CRM lead intake with custom AI front office automation by Azora Solutions.` (138 ch) | `https://azorasolution.com/services/ai-front-office` | `AI Front Office & Workflow Automation Services` | `AI front office automation` |
| `/services/custom-software` | `Custom Enterprise Software & Cloud Workflows \| Azora Solutions` (61 ch) | `Eliminate manual spreadsheets and disconnected tools with custom business software, internal portals, and cloud workflow integrations.` (135 ch) | `https://azorasolution.com/services/custom-software` | `Custom Enterprise Software & Cloud Workflows` | `custom enterprise software development` |
| `/services/website-development` | `Custom Business Website Design & Development \| Azora Solutions` (62 ch) | `Fast, mobile-first business websites engineered for Core Web Vitals, conversion funnels, and search visibility across the United States.` (137 ch) | `https://azorasolution.com/services/website-development` | `Conversion-Focused Business Website Development` | `business website development` |
| `/services/local-seo` | `Local SEO & Google Business Profile Services \| Azora Solutions` (61 ch) | `Improve local search visibility and Google Maps discovery with technical SEO, Google Business Profile optimization, and clean US citations.` (141 ch) | `https://azorasolution.com/services/local-seo` | `Local SEO & Organic Search Growth Services` | `local SEO services` |
| `/services/digital-growth` | `Digital Growth & Organic Lead Generation \| Azora Solutions` (57 ch) | `Build predictable inbound pipelines with conversion rate optimization, high-intent landing pages, and transparent analytics attribution.` (135 ch) | `https://azorasolution.com/services/digital-growth` | `Digital Growth & Qualified Lead Generation` | `digital growth services` |
| `/services/technical-support` | `Website Maintenance & Technical Support \| Azora Solutions` (56 ch) | `Keep your business website and cloud workflows fast, secure, and updated with proactive monitoring, backups, and responsive engineer support.` (141 ch) | `https://azorasolution.com/services/technical-support` | `Website Maintenance & Ongoing Technical Support` | `website maintenance and technical support` |
| `/morrisville-nc` | `Morrisville & Triangle NC Web, AI & Local SEO \| Azora Solutions` (62 ch) | `Serving Morrisville, Cary, Raleigh, and Durham businesses with AI front office automation, custom software, web development, and local SEO.` (139 ch) | `https://azorasolution.com/morrisville-nc` | `AI Automation, Web Engineering & Local SEO in Morrisville, NC` | `Morrisville NC web design and local SEO` |
| `/resources/` | `AI, Software, Web & SEO Insights \| Azora Solutions` (50 ch) | `Practical guides on AI front office automation, custom business software, website speed, and US local SEO from the Azora Solutions team.` (137 ch) | `https://azorasolution.com/resources` | `Digital Technology, AI & Organic Growth Guides` | `business AI automation and local SEO guides` |

---

## 3. Open Graph & Brand Visuals Alignment (Phase 5 Preview)
- Every public page's `og:image` and `twitter:image` should upgrade from `/assets/img/plans/plan-website-growth.jpg` to a dedicated **`1200×630` Azora Solutions branded OG card** (e.g., `/assets/img/brand/azora-og-1200x630.png`) or page-specific `1200×630` social image.
- Every page's `<link rel="icon">` should upgrade from `data:image/svg+xml` to proper crawlable files:
  - `/favicon.ico` (multi-size 16/32/48px)
  - `/assets/img/brand/favicon-48x48.png`
  - `/assets/img/brand/favicon-96x96.png`
  - `/assets/img/brand/apple-touch-icon.png` (`180×180`)
  - High-res Organization logo `/assets/img/brand/azora-logo-512.png` (`512×512`) for `Organization.logo` schema.
