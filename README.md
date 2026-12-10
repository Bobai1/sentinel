# Perseus + Sentinel

One Next.js app. The Perseus marketing site is the root. Sentinel, the on-chain monitor, stays at `/sentinel`.

## Perseus

Public pages: `/`, `/services` and each service, `/case-studies` and each study, `/team`, `/why-perseus`, `/contact`, `/security`, and `/.well-known/security.txt`.

The contact form posts to `POST /api/contact`. The handler checks the fields, rate-limits by IP, and sends the message through the Resend HTTP API. `RESEND_API_KEY`, `CONTACT_TO` (default `security@perseus.ltd`), and `CONTACT_FROM` (default `Perseus Website <security@perseus.ltd>`) configure it. If the key is missing the route returns a clear error and the form falls back to a mailto draft.

## Sentinel

Sentinel is a read-only on-chain monitor for Ethereum and Tron. It follows fund flows across hops and flags arrivals at labelled exchange endpoints as KYC leads. The live dashboard is `/sentinel/live`. Wallet tracing, including Tron, is `/sentinel/trace`. Wallet dossiers and a historical Tron backtrace are part of that console. No keys are loaded and no transactions are broadcast.

`/sentinel` is the product page and the health check. Polling intervals are `SENTINEL_POLL_MS` (floor 4s) and `SENTINEL_TRON_POLL_MS` (floor 8s). `SENTINEL_DETECTOR=0` stops the loops. SQLite lives in `SENTINEL_DATA_DIR`, default `./data`.

On a 1 GB host, cap the heap:

```bash
node --max-old-space-size=384 server.js
```

or `NODE_OPTIONS=--max-old-space-size=384`. The standalone start script reads `NODE_HEAP_MB` (default 384).

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

`npm run build` then `npm start` copies static assets into the standalone bundle and runs `node server.js`. `npm run typecheck` runs `tsc --noEmit`.

## Deploy

Render still builds the Dockerfile from `render.yaml` (service name `sentinel`, health check `/sentinel`, disk at `/app/data`). Merging to `main` autodeploys.

The small VPS path is a prebuilt standalone bundle. See `deploy/DEPLOY.md`.
