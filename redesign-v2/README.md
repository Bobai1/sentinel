# Perseus scroll story — opening chapters

A static preview of the opening of perseus.ltd. Mostly off-white, with one black hero. Photography is real and credited in `CREDITS.md`. The spider is a small ink drawing.

This cut stops after the hero, the offer, the origin, the living register, and one photographic chapter. Later chapters are not here.

## What is on the page

- **Hero.** What Perseus sells, in one line, with links to the live API and Hackenomics.
- **What we offer.** The Incidents API, compliance screening, and research / Hackenomics. Limits are the ones published on perseus.ltd. There is no public price, and `/pricing` is not a page, so Pricing in the nav goes to the API plan list.
- **Origin.** Why the watch is wider than one sector, beside a field photograph.
- **Register.** Live rows from `https://perseus.ltd/api/v1/incidents`, then `/api/v1/incidents` if that fails. If both fail, the table says so and stays empty.
- **The field.** A horizontal strip of photographs on a wide screen. It stacks on small screens and when motion is reduced.

## Build

```bash
npm install
npm run build
npm run preview
```

Output is `redesign-v2/dist/`, with base path `/v2/`. Open `http://127.0.0.1:4173/v2/`.

`?at=offer`, `?at=origin`, `?at=register`, or `?at=field` jumps to that chapter.

## Motion

Lenis smooths the wheel. ScrollTrigger moves the ink spider, a slight vertical drift on the origin photograph, and the horizontal field strip. Those are transforms only. `prefers-reduced-motion: reduce` leaves a static page and stacks the photographs.
