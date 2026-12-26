# syntax=docker/dockerfile:1
#
# One image: the API, the Discord bot, the job runner and the built web app.
# Build context is the repository root (the Bun workspace root, and the seed needs data/):
#   docker build -t ghcr.io/agjs/raidnight:<version> .
#
# The paths mirror the repo (/srv/raid-planner/apps/api, /srv/raid-planner/apps/ui/dist and /srv/raid-planner/data)
# so the relative paths in the code (migrations, apps/ui/dist, DATA_DIR) resolve unchanged.
# Only the data files the seed reads are copied (data/raids.json, data/seed/); data/raw is not.

ARG BUN_VERSION=1.4.2

FROM oven/bun:${BUN_VERSION}-slim@sha256:cb3bbbb08e13a4a2ff400f24c7a2a1d5efa83f6ef8544d52d95a519631e2fc61 AS base
WORKDIR /srv/raid-planner

# Full install (dev tools too) and the web build.
FROM base AS build
COPY package.json bun.lock bunfig.toml ./
COPY apps/api/package.json apps/api/
COPY apps/ui/package.json apps/ui/
RUN bun install --frozen-lockfile
COPY apps/api apps/api
COPY apps/ui apps/ui
COPY data/raids.json data/raids.json
COPY data/seed data/seed
RUN bun run build

# Runtime dependencies only.
FROM base AS prod-deps
COPY package.json bun.lock bunfig.toml ./
COPY apps/api/package.json apps/api/
COPY apps/ui/package.json apps/ui/
RUN bun install --frozen-lockfile --production

FROM base AS runtime
ENV NODE_ENV=production \
    PORT=3000
COPY --from=prod-deps /srv/raid-planner/node_modules ./node_modules
COPY --from=build /srv/raid-planner/package.json ./
COPY --from=build /srv/raid-planner/apps/api/package.json ./apps/api/
COPY --from=build /srv/raid-planner/apps/api/src ./apps/api/src
# The one-off script that registers the bot's slash commands (see the self-hosting guides).
COPY --from=build /srv/raid-planner/apps/api/scripts/discord ./apps/api/scripts/discord
COPY --from=build /srv/raid-planner/apps/api/migrations ./apps/api/migrations
COPY --from=build /srv/raid-planner/apps/ui/dist ./apps/ui/dist
COPY --from=build /srv/raid-planner/data ./data

# Numeric non-root user (the oven/bun image has uid 1000); the Pod spec also requires runAsNonRoot.
USER 1000:1000
EXPOSE 3000

# Migrations and the idempotent game-data seed under one database lock, then the server (exec so it gets SIGTERM).
CMD ["sh", "-c", "bun apps/api/src/clients/postgres/prepare.ts && exec bun apps/api/src/index.ts"]
