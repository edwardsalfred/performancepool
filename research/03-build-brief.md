# Performance Pool — Website Build Brief

## Goal in one line

A single-page, scroll-animated site that reads "this is the most reliable pool service in north Mississippi" in under five seconds, and gets the visitor to call 662-801-8095 or fill out a quote form on the first scroll.

---

## Design direction

### Color palette (locked)
| Role | Hex | Notes |
|---|---|---|
| Primary | `#2E6CE6` | Royal pool blue from the existing wordmark. CTAs, link hover, badges. |
| Ink / body | `#0B1D54` | Deep navy. All body type. |
| Aqua | `#9CDDF5` | Water-line accent. Used in the hero glow, not in copy. |
| Paper | `#F5F9FC` | Soft sky-paper background for alt sections. |
| Sand | `#F7F4EC` | Warm neutral for the founder block, to break the all-blue rhythm. |
| White | `#FFFFFF` | Default page background. |

### Typography (locked)
- **Hero / display:** Bebas Neue — heavy, condensed, free, mirrors the wordmark.
- **Body / UI:** Inter — clean, legible at small sizes, multi-weight.
- **Numerals:** Inter `font-variant-numeric: tabular-nums` for the phone block.

### Photography
Use the three downloaded in-house photos at full resolution:
- `pool-original.jpg` → hero background (kidney pool, clean water).
- `plumbing-original.jpg` → maintenance section (the pump + sand filter rig).
- `tarp-original.jpg` → seasonal section (winter tarp).

No stock. No splash SVGs. No clip art.

### Animation
- Scroll-triggered fade-up on every section (`IntersectionObserver` + a 3s force-visible fallback per Gotcha #11).
- Hero pool photo gets a slow Ken Burns drift (subtle, 18s duration).
- Service cards lift 4px and the accent bar widens on hover.
- Count-up only on real quantities (counties served = 4, years route-tested, visits per route). Never on years.
- Respects `prefers-reduced-motion`.

### What to avoid
- Em-dashes in any user-facing copy.
- Carousels of any kind.
- Stock pool clipart, bubble SVGs, splash icons.
- "Coming Soon" testimonial placeholders.
- Hot-linked Wix CDN images.

---

## Site architecture

Single-page with section anchors (matches the existing structure but rebuilt). One-page is correct for this market — Pristine's multi-page architecture is overkill for a four-county route operator.

```
#top      Sticky nav with logo + 662.801.8095 tap-to-call
#hero     Headline + sub + dual CTA (call + quote)
#trust    Four-county chip row + one-line proof
#services Three cards: Cleaning & Treatment | Maintenance | Specialty
#plans    Weekly / Bi-weekly / Seasonal maintenance plans
#process  What happens on a visit (six-step strip)
#founder  Owner block with portrait placeholder + story
#gallery  Three full-width photo strips with captions
#quote    Form + alternate tap-to-call
#footer   Address, hours, social, "Created by Chatbot Boy AI" credit
```

Nav links: Services | Plans | About | Gallery | Get a Quote | `📞 662.801.8095` (CTA).

---

## Content framework

### Homepage headline (three options to choose from)

1. **Crystal water. Every week. Across north Mississippi.**
2. **The pool service Oxford trusts. Weekly visits, clean water, no calls back.**
3. **A clean pool, every Friday. Without you lifting a vacuum.**

Recommended: option 1. Geo-anchored, rhythm-led, no em-dashes.

### Subhead
"Performance Pool keeps residential and small-commercial pools in Lafayette, Yalobusha, Panola, and Pontotoc counties swimming-ready, week after week."

### Value-prop strip (under the hero)
Four short proof points as chips:
- Locally owned in Oxford, MS
- Four counties on weekly routes
- Cleaning, treatment, plumbing, openings, closings
- Real photos, real pools

### Service cards (copy)

**Cleaning & Treatment**
> Vacuum the bottom, skim the top, blow off the concrete. Test the water, balance the chemistry, backwash the system. The basics done right, every week.

**Maintenance**
> Plumbing repairs, sand changes, filter swaps, pump and chlorinator replacement. We carry the parts and the patience.

**Specialty**
> Opening and closing pools for the season. Mesh and solid tarps fitted and tied. Spring-ready by April, locked down by October.

### Maintenance plans (recommended pricing anchors — confirm with client)
- **Weekly** — full cleaning + chemistry. Starting from $35/visit.
- **Bi-weekly** — chemistry maintenance with rotating deep clean. Starting from $40/visit.
- **Seasonal** — open and close, tarp install, equipment check. Starting from $250/event.

> Note: starting-from prices are placeholders for client confirmation. Pricing language uses "starting from" so the client can keep pricing flexible by pool size.

### Process strip ("What happens on a visit")
1. Vacuum the bottom
2. Skim the top
3. Blow off the concrete
4. Test the water
5. Balance the chemistry
6. Backwash the system

### Founder block
Heading: **"A pool service that actually shows up."**
Placeholder body: Owner story, route history, why "Performance" is in the name. Portrait placeholder is clearly marked — client to supply real photo.

### SEO meta
- `<title>Performance Pool | Pool Cleaning & Treatment in Oxford MS</title>`
- meta description: "Weekly pool cleaning, treatment, and maintenance across Lafayette, Yalobusha, Panola, and Pontotoc counties. Call 662.801.8095."
- LocalBusiness JSON-LD with phone, area served, hours placeholder.

---

## Conversion playbook

- **Primary goal:** phone call to 662.801.8095.
- **Secondary goal:** quote-form submission to performancepools22@gmail.com.
- **Trust signals:**
  - Four-county chip row above the fold.
  - Founder block with photo placeholder.
  - Three real in-house photos with captions in the gallery strip.
  - Locked phone in the sticky nav.
- **Lead capture:** Six-field form (name, phone, email, address, pool type, message). Submits via mailto: as the no-backend fallback; if Netlify Forms is enabled at deploy, swap the action attribute (single-line change documented in README).

---

## Stack and deploy

- Static HTML + CSS + JS, no framework.
- GSAP + ScrollTrigger for the hero water-line and the section parallax. Loaded via CDN with `defer`.
- Self-hosted Bebas Neue + Inter via Google Fonts preconnect.
- Deploy targets: Netlify or Vercel. Both config files already present at the project root pinning publish dir to `site/`.

---

## Hard stop — approval needed

The next step is the build itself. Before I write the site code, please confirm:

1. **Headline:** keep option 1 ("Crystal water. Every week. Across north Mississippi.") or pick 2 / 3?
2. **Color palette:** keep the royal-blue + navy + aqua locked above, or push it cooler / warmer?
3. **Pricing anchors:** publish "starting from $35 / $40 / $250" placeholders, or hide the pricing strip entirely until the client supplies real numbers?
4. **Founder block:** ship with a clearly marked portrait placeholder, or hide the block until a real photo is supplied?
5. **Service area:** lock the four named counties (Lafayette, Yalobusha, Panola, Pontotoc), or broaden / narrow?

If silence = proceed, I default to: headline option 1, palette as locked, pricing strip published with "starting from" placeholders, founder block shipped with portrait placeholder, four counties locked.
