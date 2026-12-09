# Perseus scroll story — concept stage

Standalone static preview of the first two frames of the perseus.ltd scroll story.

This cut is the **hero** and a **rough origin transition** only. Later chapters (incident register, threat web, products, instinct, research, contact) are not in this build.

## What you see

1. **Hero.** The crawler — a pale, mechanical spider — rests in the centre of a faint network web. Full-viewport, full width.
2. **Scroll.** The camera pulls back: the web spreads to the edges, the crawler draws in and opens its stance, and a first origin line comes up.

Copy is taken from the live positioning of Perseus Ltd (security intelligence for software companies, crypto as one sector). No invented clients, stats, or quotes.

## Build

From this folder:

```bash
npm install
npm run build
```

Output: `redesign-v2/dist/`. Assets are emitted with base path `/v2/`, so the folder is meant to be served at `https://perseus.ltd/v2/`.

Preview locally:

```bash
npm run preview
```

Then open `http://127.0.0.1:4173/v2/`.

`?frame=origin` jumps to the transition frame (used for screenshots).

## Motion

GSAP ScrollTrigger scrubs the transition. Lenis smooths wheel scrolling and leaves touch scrolling native. Animation is transform and opacity only: the web scales by an SVG transform, the crawler by CSS transform, leg joints by SVG `rotate`. There is no infinite animation, blur, or drop-shadow. `prefers-reduced-motion: reduce` stacks the two frames as a static page.

## Stack

Plain HTML, CSS, and JS, bundled with Vite. GSAP, ScrollTrigger, and Lenis are dependencies. The crawler and web are hand-built SVG.
