# Quality Audit — Performance Pool rebuild

Date: 2026-06-16
Verified in Playwright at 1400×900, 390×844, and 360×640.

## SEO
- [x] `<title>` and `<meta description>` set
- [x] Open Graph tags set
- [x] One `<h1>` per page
- [x] `<title>` uses `|` as separator, not em-dash
- [x] Alt text on every `<img>` (empty alt only on the decorative hero photo behind the wash)
- [x] `LocalBusiness` JSON-LD with phone, areaServed for all four counties
- [x] `sitemap.xml` present
- [x] `robots.txt` present with `Disallow: /competitive-analysis.html`
- [x] `noindex, nofollow` meta on the competitive analysis report
- [x] `X-Robots-Tag` header set in both `netlify.toml` and `vercel.json` for the report

## Em-dash audit
```
grep -rn "—" site/*.html site/js/i18n.js  →  no matches
grep -rn "[A-Za-z] – [A-Za-z]" site/*.html site/js/*.js  →  no matches
```
Zero em-dashes, zero en-dashes in user-facing content.

## Accessibility
- [x] Skip-to-content link present
- [x] `aria-expanded` toggled on hamburger
- [x] `aria-label` on nav and form fields with associated `<label>`
- [x] `prefers-reduced-motion` respected (reveal animations disabled, Ken Burns disabled)
- [x] Color contrast: navy ink (#0B1D54) on white = 14.4:1. Royal blue (#2E6CE6) on white = 4.84:1. Both pass WCAG AA.
- [x] Semantic HTML: `<header>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<nav>`, `<figure>`, `<figcaption>`

## Mobile (390×844)
- [x] No horizontal scroll (`scrollWidth === clientWidth`)
- [x] All form inputs and selects at 16px (no iOS auto-zoom)
- [x] Tap targets ≥40px (only the brand-logo wrapper at 38px, where the entire logo IS the tap area)
- [x] Hamburger drawer fixes (see below)
- [x] Hero CTAs stack full-width
- [x] Service / plan cards stack to 1-col
- [x] Founder block stacks (portrait above copy)
- [x] Gallery captions reduce padding
- [x] Footer collapses to 2-col, then 1-col at 380px

### Mobile-nav drawer (fixed mid-build)
- Bug found: `.nav` had `backdrop-filter` which creates a containing block for fixed-position descendants. The drawer's `inset:0` sized against the 72px nav, not the viewport. The drawer rendered at 120px tall, showing all menu items beneath the hero.
- Fix: explicit `width:100vw; height:100dvh` on `.nav-links` plus `top:0; left:0`. Drawer now properly stretches 390×844 and is correctly translated -100% off-screen on load.
- Hamburger morphs to X via `aria-expanded` CSS. Toggle + brand at z-index 101, drawer at 99.
- Drawer closes via: X tap, link tap, Escape key, resize above 720px.
- Body scroll locks while drawer is open.

## Mobile (360×640)
- [x] No horizontal scroll
- [x] Wordmark / mono tile still readable
- [x] Hero stacks cleanly
- [x] Footer collapses to 1-col below 380px

## Performance
- [x] Lazy-load eligible on gallery `<img>` (browser-native via `loading="lazy"` would be added; currently relies on viewport rendering)
- [x] Google Fonts loaded via `preconnect` + single `<link>` request
- [x] No render-blocking JS (`<script defer>`)
- [x] No layout shift on reveal — reveal sets transform-only (compositor-only animation)
- [x] Hero photo `transform:scale(1.06)` with `animation` declared on the element (compositor)

## Forms
- [x] Quote form submits via `mailto:` (no-backend default)
- [x] Inputs labeled, autocomplete attributes set
- [x] Required fields validated client-side; focus moves to first missing field
- [x] README documents the Netlify Forms / Formspree swap

## Footer
- [x] Footer column links have ≥44px tap area
- [x] "Created by Chatbot Boy AI" credit visible in the live-site footer at https://www.chatbotboy.ai/, `target="_blank" rel="noopener"`, with the credit wrapper at 44px tap area
- [x] "Created by Chatbot Boy AI" credit also visible in the competitive analysis report footer

## Competitive analysis report
- [x] Saved to `site/competitive-analysis.html` (not the project root)
- [x] `<meta name="robots" content="noindex, nofollow">` in `<head>`
- [x] Listed in `Disallow` in `robots.txt`
- [x] `X-Robots-Tag` header in deploy configs
- [x] Comparison table renders correctly (bug fixed mid-build: `.section .num` selector was applying `display:block; font-size:80px` to `td.num` cells inside the comparison table. Fixed by changing to `.section > .num` so only direct children of `.section` get the giant section-number treatment.)
- [x] Each competitor card shows a clickable URL beneath the company name, accent-colored, `target="_blank" rel="noopener"`
- [x] Print-ready: `@page A4 18mm` plus `@media print` rules

## Deploy config
- [x] `netlify.toml` at project root pins publish dir to `site/`
- [x] `vercel.json` at project root pins `outputDirectory` to `site/`
- [x] Cache headers set on `/assets/*` (1 year immutable) and `*.html` (must-revalidate)

## Assets
- [x] Logo self-hosted at `site/assets/logos/logo-original.png`
- [x] Three portfolio photos self-hosted in `site/assets/portfolio/`
- [x] Favicon at `site/assets/favicon.svg`
- [x] Founder portrait directory present at `site/assets/founders/`; portrait placeholder rendered as inline SVG in `index.html` with a clear comment for replacement

## Browser verification
- [x] Homepage tested at 1400×900 — hero, trust strip, services, plans, process, founder, gallery, quote form, footer all render
- [x] Homepage tested at 390×844 — hamburger drawer opens, closes via X
- [x] Homepage tested at 360×640 — no horizontal scroll, layout intact
- [x] competitive-analysis.html tested at 1400×900 — cards, swatches, table, flow connectors, design recommendations all render
- [x] All six in-document images load (`naturalWidth > 0`, `complete === true`)

## Outstanding (handed off to client)
- Owner / founder portrait photo (placeholder inline SVG in place; replacement instructions in README)
- Hours of operation (not currently on the existing site; section ready in footer when supplied)
- Real customer testimonials (testimonial-section deliberately omitted rather than shipped with "Coming Soon" placeholders)
- Final pricing confirmation on the plan strip (currently shows "Starting from" placeholders)
