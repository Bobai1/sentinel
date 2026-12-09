# Deploy Perseus + Sentinel

One Next.js process serves the marketing site and Sentinel. It is built elsewhere and copied to the VPS. The server is Ubuntu 20.04 (glibc 2.31), x86_64, about 1 GB of RAM, with nginx in front and TLS at Cloudflare.

## VPS bundle

`deploy/package-standalone.sh` builds a standalone tree inside Debian bullseye so `better-sqlite3` matches glibc 2.31, then packs it with a portable Node linux-x64 binary:

```bash
deploy/package-standalone.sh /opt/cursor/artifacts/perseus-sentinel-standalone.tar.gz
```

On the server:

```bash
sudo mkdir -p /opt/perseus-sentinel /var/lib/perseus
sudo tar -xzf perseus-sentinel-standalone.tar.gz -C /opt/perseus-sentinel --strip-components=1
sudo chown -R perseus:perseus /opt/perseus-sentinel /var/lib/perseus
```

The archive root is `perseus-sentinel/`. `start.sh` runs `bin/node --max-old-space-size=384 app/server.js`.

| Variable | Purpose |
| --- | --- |
| `PORT` | Listen port. Default `3000`. |
| `HOSTNAME` | Bind address. Default `127.0.0.1` in `start.sh`. Use `0.0.0.0` only if nothing else is in front. |
| `NODE_HEAP_MB` | V8 old-space cap in megabytes. Default `384`. |
| `SENTINEL_DATA_DIR` | SQLite directory. Default `./data` beside the app; the unit file uses `/var/lib/perseus`. |
| `SENTINEL_DETECTOR` | `0` stops polling and leaves the pages up. |
| `SENTINEL_POLL_MS` | Ethereum poll interval. Floor `4000`. `30000` is a better fit for this box. |
| `SENTINEL_TRON_POLL_MS` | Tron poll interval. Floor `8000`. |
| `RESEND_API_KEY` | Required for the contact form to send mail. Without it, `POST /api/contact` returns 503 and the form opens a mailto draft. |
| `CONTACT_TO` | Inbox. Default `security@perseus.ltd`. |
| `CONTACT_FROM` | From header. Default `Perseus Website <security@perseus.ltd>`. The address must be a verified Resend sender. |

Put secrets in a systemd drop-in or `/etc/perseus.env` (mode `0600`), not in the git tree.

`deploy/perseus.service` is an example unit. `MemoryMax=700M` leaves room for nginx. `deploy/nginx-perseus.conf` proxies `perseus.ltd` to `127.0.0.1:3000`, including `/.well-known/security.txt`.

Health check for the process is `GET /sentinel` (HTTP 200).

## Render

`render.yaml` is still a Docker web service named `sentinel`, health check `/sentinel`, disk at `/app/data`. The image sets `SENTINEL_DATA_DIR=/app/data` and `NODE_OPTIONS=--max-old-space-size=384`. `RESEND_API_KEY`, `CONTACT_TO`, and `CONTACT_FROM` are `sync: false` — set them in the dashboard. Do not merge to `main` until that is intentional: merging autodeploys.

## Local production check

```bash
npm run build
npm start
```

`npm start` prepares the standalone folder and runs `node server.js`, the same entrypoint Docker and the VPS use.
