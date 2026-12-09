# CYRUNS Miles website

Rebuild of [miles.cyruns.com](https://miles.cyruns.com) with [Astro](https://astro.build) and Tailwind CSS. A fast static site: no jQuery, no client-side event loading.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

Requires Node 22.12+.

## Where content lives

| What | Where |
|---|---|
| Upcoming races | WordPress events list on cyruns.com, fetched at build time (`src/lib/events.ts`). Events with visibility `only_miles` or `on_both` are shown. Falls back to `src/data/events.snapshot.json` if the API is unreachable. |
| Testimonials, gallery, values, FAQs, contact details | `src/data/site.ts` |
| Pages | `src/pages/` |

Because events are loaded at build time, **rebuild the site after editing events in WordPress** (on Vercel/Netlify, add a deploy hook and call it from WordPress, or schedule a daily rebuild).

## Configuration

Copy `.env.example` to `.env`:

- `CYRUNS_EVENTS_API`: events API URL (defaults to cyruns.com).
- `PUBLIC_FORM_ENDPOINT`: where the contact form POSTs (e.g. Formspree / Web3Forms). If empty, the form opens WhatsApp with the enquiry pre-filled.

## Before launch

- Move images from `miles.cyruns.com/assets/img` into `public/` (currently hot-linked, see `ASSETS` in `src/data/site.ts`).
- Confirm the WhatsApp number and the draft FAQ answers in `src/data/site.ts`.

## Animations

Motion is built with [GSAP](https://gsap.com) (ScrollTrigger, SplitText) and [Lenis](https://lenis.darkroom.engineering) smooth scrolling, all set up in `src/scripts/motion.ts`. Pages opt in with data attributes, for example `data-reveal`, `data-reveal="split"`, `data-count`, `data-parallax="0.2"` and `data-magnetic`; the top of `motion.ts` lists them all. Everything is skipped for visitors who turn on "reduce motion", and the site still works with JavaScript off.
