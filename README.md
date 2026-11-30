# AFFECTIONED — link page

One screen: the whole store hanging on a rail, the wordmark, and five links
(WhatsApp, TikTok, Instagram, Shopee, website). Light by default — pure white,
never cream — with a dark option. Fully static.

Next.js 16 (App Router) · TypeScript · Tailwind v4 · no UI library, no animation
library — icons are inline SVG, motion is one hand-written rAF loop.

---

## Run

```bash
npm install
npm run dev        # http://localhost:3000/profile
npm run build      # static output
npm start
```

Deploy to Vercel (or Netlify) as-is — no server code, no environment variables.

The app lives under `basePath: "/profile"` (`lib/base-path.ts`): it is served at
`affectioned.com/profile` via a rewrite in the storefront, so locally it runs at
`http://localhost:3000/profile`. Paths to files in `public/` used in plain `<img>`
or metadata must be prefixed with `BASE_PATH`.

---

## What's on the page

| # | Link | Destination |
|---|------|-------------|
| 01 | WhatsApp | `https://wa.me/6285179953135` (+62 851-7995-3135) |
| 02 | TikTok | `https://www.tiktok.com/@affectioned_` |
| 03 | Instagram | `https://www.instagram.com/affectioned_` |
| 04 | Shopee | `https://shopee.co.id/affectioned_` |
| 05 | Website | `https://affectioned.com` |

Links live in `app/page.tsx` (`links` array). Labels render from that object, so
editing one line changes the row.

---

## The rack

`components/Rack.tsx` + `lib/swing.ts` + `components/Hanger.tsx`.

- **69 garments** — every article in the live store — cut out with alpha
  (`public/garments`), hanging on a fixed metal rail.
- **Scrollable**: swipe on touch, drag or wheel with the mouse, or the ‹ › arrows.
  A hairline progress bar shows the position and `+N →` counts the articles still
  off the right edge. Native `overflow-x` + scroll-snap, so it never fights the
  page.
- Each garment is an `<a>` to its product page on the store.
- Hovering a garment reports its name and price in the caption line under the rack.
- The rail is fixed while the garments slide along it; a `mask-image` dissolves
  both edges instead of cutting them.
- Motion is a damped pendulum about the hook: gravity, air damping, a slow
  ambient breath, a nudge when the pointer enters, and inertia when the rack is
  scrolled. The **composed** angle is clamped to ±2.9°, so nothing can spin or
  flip. Denim uses a heavier pendulum than the tees.
- One shared `requestAnimationFrame`, paused when the tab is hidden, disabled
  under `prefers-reduced-motion`, and culled every 400 ms so only the garments on
  screen are animated.

To change the line-up, regenerate from the store (see **Assets**) rather than
editing `lib/garments.ts` by hand.

---

## Theme

- **Light is the default**: `#ffffff` (no cream anywhere). Dark is opt-in.
- `:root` carries the light tokens and `[data-theme="dark"]` overrides them, so a
  page with no attribute at all still renders light.
- The choice is stored in `localStorage` (`aff-theme`) and applied by an inline
  script before paint, so there is no flash of the wrong theme.
- The toggle holds no React state: both labels sit in the DOM and CSS picks one
  from `html[data-theme]`, so the server HTML and the client always agree.
- Tailwind's `dark:` variant is bound to `[data-theme="dark"]`, not the OS.

Tokens live in `app/globals.css` and are exposed as Tailwind colours
(`bg-bg`, `text-fg`, `border-line`, `text-accent`).

---

## Assets — where the garments come from

`public/garments/<slug>-320.webp` and `-520.webp` are generated from the store's
own product photos by two scripts:

```bash
~/.venv-aff/bin/python scripts/prep-store.py          # key the cream sweep → cutouts
~/.venv-aff/bin/python scripts/fix-white-garments.py  # the white-on-cream exceptions
~/.venv-aff/bin/python scripts/gen-products.py        # writes lib/garments.ts
```

`prep-store.py` keys the brand's cream sweep (`#F2F1EC`) with tolerance 12, fills
enclosed alpha pockets, and rebuilds the colour of the outer 6 px band from the
garment's interior so no cream rim survives on a dark page.

White garments cannot be keyed by colour — parts of the fabric measure identical
to the sweep — so `fix-white-garments.py` borrows a silhouette: the brand's own
alpha cutout where one exists, otherwise the mask of a sibling colourway shot on
the same rig.

`gen-products.py` derives aspect ratios from the cutout files themselves, so never
hand-write them in `lib/garments.ts`.

---

## Performance

Measured on `next start`, 390×844, 4× CPU throttle, 1.6 Mbps, cold cache:

| | |
|---|---|
| HTML | 13 KB |
| JS (gzip) | 140 KB |
| CSS | 6 KB |
| Images | 931 KB (69 requests) |
| Total | 1.1 MB |
| DOMContentLoaded | 372 ms |
| Load | 1.6 s |

How it stays there: 320 px variants with `srcset`, images arriving in batches of
six right after paint (8 immediately, never blank), off-screen garments culled
from the animation loop, and one rAF loop for the whole page using transforms
only.
