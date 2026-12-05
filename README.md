# Perseus and Sentinel

This repository serves the Perseus marketing site and the Sentinel on-chain monitor from one Next.js app.

Perseus is the public site: home, services, case studies, team, why Perseus, contact, and the responsible-disclosure policy. Sentinel is Perseus's read-only monitoring product. It stays under `/sentinel`.

## What Sentinel does

Sentinel watches Ethereum and Tron for fund flows involving tracked wallets, follows those flows across hops, and flags arrivals at labelled exchange endpoints as KYC leads.

- Reads new Ethereum blocks via a configurable JSON-RPC endpoint.
- Reads Tron blocks and TRC-20 transfers via TronGrid.
- Detects large native transfers, unlimited approvals, watched addresses, and funded contract deployments on Ethereum.
- Follows ETH / TRX / stablecoin outflows up to three hops.
- Flags flows that land on labelled exchange endpoints as KYC leads.
- Exposes a live dashboard at `/sentinel/live` and a wallet tracing console at `/sentinel/trace`.
- Includes a historical Tron backtrace and wallet dossiers with funding sources and destinations.

Everything is read-only. No keys are loaded and no transactions are broadcast.

The detector process starts with the Node server (`instrumentation.ts`) unless `SENTINEL_DETECTOR=0`. SQLite lives at `data/sentinel.sqlite` relative to the working directory. On Render that directory is the disk mounted at `/app/data`.

## Routes

- `/` Perseus home, including the Sentinel product section
- `/services` and `/services/[id]`
- `/case-studies` and `/case-studies/[id]`
- `/team`
- `/why-perseus`
- `/contact`
- `/security` responsible disclosure
- `/.well-known/security.txt`
- `/sentinel`, `/sentinel/live`, `/sentinel/trace`, `/sentinel/login`
- `POST /api/contact`

Render's health check stays on `/sentinel`.

## Running locally

```bash
npm install
cp .env.example .env
npm run dev
```

Set `SENTINEL_RPC_URL` and `SENTINEL_TRON_RPC_URL` to your providers. The defaults are public endpoints and are rate-limited.

The contact form posts to `POST /api/contact`. That route sends mail through Resend's HTTP API when `RESEND_API_KEY` is set. `CONTACT_TO` defaults to `info@perseus.ltd` and `CONTACT_FROM` defaults to `Perseus Website <security@perseus.ltd>`. If the key is missing, the route returns an error and the form offers a `mailto:` draft instead.

## Deploying

`render.yaml` defines a single always-on Docker web service with a persistent disk for SQLite. The health check path is `/sentinel`. `RESEND_API_KEY`, `CONTACT_TO`, and `CONTACT_FROM` are blueprint variables with `sync: false`, so they are entered in the dashboard and are not committed.

The sending domain in `CONTACT_FROM` has to be verified in Resend before delivery works.
