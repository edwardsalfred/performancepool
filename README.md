# Performance Pool

Single-page marketing site for Performance Pool Cleaning &amp; Treatment in Oxford, MS. Static HTML + CSS + vanilla JS. No build step.

## Project layout

```
performancepool/
├── netlify.toml                 # Pins publish = "site"
├── vercel.json                  # Same, for Vercel
├── README.md
├── research/                    # Strategy deliverables
│   ├── 01-client-brand.md
│   ├── 02-competitor-analysis.md
│   └── 03-build-brief.md
└── site/                        # Publish directory
    ├── index.html
    ├── competitive-analysis.html  # noindex'd client deliverable
    ├── robots.txt
    ├── sitemap.xml
    ├── css/styles.css
    ├── js/main.js
    └── assets/
        ├── favicon.svg
        ├── logos/logo-original.png
        ├── founders/                  # empty - drop owner.jpg here
        └── portfolio/
            ├── pool-original.jpg
            ├── plumbing-original.jpg
            └── tarp-original.jpg
```

## Local preview

From the project root:

```bash
cd site
python -m http.server 8765
# then open http://localhost:8765/
```

Use port 8765 (not 8080, which is commonly squatted).

## Deploy

### Netlify
Drop the project root into Netlify (or `netlify deploy --prod` from the project root). The `netlify.toml` pins the publish directory to `site/` and sets cache headers.

### Vercel
Same idea. `vercel.json` sets `outputDirectory: "site"` plus headers. `vercel deploy` works from the project root.

## Quote form

The form currently submits via `mailto:performancepools22@gmail.com` so it works on any static host with no backend. To upgrade to a real form endpoint:

- **Netlify Forms:** in `site/index.html`, find `<form id="quoteForm">`, remove the `action=` and `enctype=` attributes, and add `data-netlify="true"`. Netlify will auto-detect and deliver submissions.
- **Formspree / Web3Forms / Basin:** swap the `action=` attribute to the endpoint URL, change `method` to `POST`, remove `enctype="text/plain"`, and the form will POST as JSON.

## Scroll-driven hero

The hero replays a dirty-pool-to-clean-pool transformation video as the user scrolls. Source video lives at the project root (`finalpooltransitionvideo.mp4`, not deployed). Frames are pre-extracted to `site/assets/hero-frames/` (113 JPEGs at 14fps, ~20MB total).

- **Desktop (>720px, no `prefers-reduced-motion`):** Frames preload, canvas swaps in over the static fallback image, scroll position drives the frame index across a 240vh hero section. A status badge in the top-right transitions through "Before / Cleaning in progress / After Performance Pool" as scroll progress crosses 15% and 85%.
- **Mobile or reduced motion:** Canvas is hidden via `display:none`, hero stays at single viewport height, the existing static "after" image (`/assets/portfolio/pool-original.jpg`) is used. No frames are downloaded, no scroll math runs.

To regenerate frames from a new source video:

```bash
ffmpeg -y -i finalpooltransitionvideo.mp4 \
  -vf "fps=14,scale=1600:-2" -q:v 6 \
  site/assets/hero-frames/frame_%03d.jpg
```

Then update `data-frame-count` on `<section class="hero">` in `site/index.html` to match the new frame count.

## Founder portrait

Live at `site/assets/founders/owner.png`. The photo is a transparent-PNG cut-out and is composed against an aqua radial halo plus a soft contact shadow rendered in CSS (`.founder-frame`, `.founder-halo`). To swap in a new portrait, drop a new transparent PNG at the same path and the existing CSS frame will hold. Recommended aspect ratio ~4:5; the figure should bottom-anchor.

## Hours of operation

Not currently published on the page. To add: drop a `<div class="hours">` block into the contact column of `<footer class="foot">` with the hours list.

## Brand tokens

All defined in `:root` at the top of `site/css/styles.css`:

```
--primary:#2E6CE6   royal pool blue (CTAs, accents)
--ink:#0B1D54       deep navy (body text)
--aqua:#9CDDF5      water-line accent
--paper:#F5F9FC     soft sky paper (alt sections)
--sand:#F7F4EC      warm neutral (founder block)
```

Fonts: Bebas Neue (display) and Inter (body), both from Google Fonts.

## Accessibility

- Single `<h1>` per page
- `prefers-reduced-motion` respected
- 44px minimum tap targets on mobile
- `aria-expanded` toggled on hamburger
- Skip-to-content link

## Competitive analysis report

`site/competitive-analysis.html` is the client-only research deliverable. It is `noindex` via meta tag, listed in `Disallow` in `robots.txt`, and has an `X-Robots-Tag` response header set in `netlify.toml` / `vercel.json`. Send the URL directly to the client; do not link to it from the site.
