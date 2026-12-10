FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY . .
COPY --from=dependencies /app/node_modules ./node_modules
RUN npm run build

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1
ENV SENTINEL_DATA_DIR=/app/data
ENV NODE_OPTIONS=--max-old-space-size=384
RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs sentinel \
  && mkdir -p /app/data \
  && chown sentinel:nodejs /app/data
COPY --from=builder --chown=sentinel:nodejs /app/public ./public
COPY --from=builder --chown=sentinel:nodejs /app/.next/standalone ./
COPY --from=builder --chown=sentinel:nodejs /app/.next/static ./.next/static
USER sentinel
EXPOSE 3000
CMD ["node", "server.js"]
