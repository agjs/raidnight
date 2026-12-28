# Running the app locally

The app is one Bun service (`apps/api`: the HTTP API, the job runner and the Discord bot) that also serves the web
app (`apps/ui`: Vite and React). Postgres 17 is the only data store.

## Requirements

[Bun](https://bun.sh) 1.4, and PostgreSQL 17 on your `PATH` (`initdb`, `pg_ctl`, `psql`, `createdb`).

## First run

```sh
bun install            # at the repository root
bun run db:init        # a local Postgres cluster in .pg on port 54329, with raidplanner and raidplanner_test
bun run db:migrate     # drizzle migrations into raidplanner
bun run db:seed        # raids, bosses, items, drops, stat weights, best-in-slot and presets, from data/
bun run db:dev-seed    # a sample community and upcoming raids (refused in production)
bun run dev            # API on port 3000, API docs at /swagger
bun run dev:web        # in another terminal: web app on port 5173, proxying /api
```

The local cluster uses port **54329**. Never use port 5432: another service may own it on your machine.

Development sign-in is available outside production. The sign-in page lists the sample users (Brakk as admin,
Vexa as leader, Mendra as helper, Quill as member). `bun run db:stop` stops the local cluster.

## The whole app on one port

1. `bun run build` builds the web app into `apps/ui/dist`.
2. `bun run start` serves the API and the built web app on `PORT` (default 3000). Open http://localhost:3000.

## Other ways to run it

- End-to-end check against a running API: `bun run db:dev-seed`, then `bun run smoke`. It needs a freshly
  dev-seeded database; see the header of `apps/ui/scripts/smoke-http.ts`.
- Integration checks (keys for the outside services): [self-hosting/integrations.md](../self-hosting/integrations.md).

## Layout

Server (`apps/api`):

- `src/api`: one folder per feature (`raids`, `lineup`, `loot`, ...), each with its routes, schemas and services.
- `src/lib`: pure engines (standing, start times, priorities, roster, groups, reserves, loot) and shared helpers.
- `src/clients`: everything that talks to the outside: `postgres` (schema, migrate, seed for game data, dev-seed for
  the sample community), `discord`, `blizzard`, `wcl`, `http`.
- `src/queues`: the table-backed job runner (`SKIP LOCKED`, retries) and its handlers.
- `src/bot`: the Discord bot (see its [README](../../apps/api/src/bot/README.md)).
- `src/config`, `src/middleware`: the app wiring, the environment contract, sessions and rate limits.
- `tests`: mirrors `src`; the API tests run against the test database.
- `migrations`: the SQL migrations, one per schema change (`bun run --cwd apps/api db:generate`). Production has data,
  so the schema changes only through a new migration: see [database migrations](migrations.md).

Web app (`apps/ui`):

- `src/app`: the entry point, providers and routes.
- `src/features`: one folder per area of the product. Features call the API client directly.
- `src/components/ui`: the interface primitives (button, field, select, dialog, ...). Each has a closed set of
  variants. Raw `button`, `input` and similar elements are used only here.
- `src/components/core`: shared pieces built from the primitives (page heading, profile, player list).
- `src/lib/api`: the typed API client. `schema.d.ts` is generated from the server's OpenAPI document by
  `bun run --cwd apps/ui generate:api`; never edit it by hand.
- `src/assets/css/tailwind.css`: the Tailwind 4 stylesheet and theme. Styling is Tailwind classes; there is no other CSS.

There is no sample-data mode: the web app always talks to a real server, on the seeded local database or in Docker
Compose ([self-hosting/docker-compose.md](../self-hosting/docker-compose.md)).

For the rules the planner applies, see [product/communities-and-raids.md](../product/communities-and-raids.md).
Tests and gates: [quality-gates.md](quality-gates.md).
