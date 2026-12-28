# Server

One Bun service that runs the HTTP API, the job runner and the Discord bot, and serves the built web app.

| At a glance | |
| --- | --- |
| **Runtime** | [Bun](https://bun.sh) 1.4, TypeScript |
| **HTTP** | [Elysia](https://elysiajs.com), with the OpenAPI document served at `/swagger` outside production |
| **Database** | PostgreSQL 17 through [Drizzle](https://orm.drizzle.team). It is the only data store: jobs and the bot's outbox are tables too. |
| **Port** | `PORT`, 3000 by default |

## Layout

| Path | What it holds |
| --- | --- |
| `src/index.ts` | The entry point: starts the API, the job runner and the bot, and serves `apps/ui/dist` when it exists. |
| `src/api/` | One folder per feature (`raids`, `lineup`, `loot`, `communities` and others). See the file roles below. |
| `src/lib/` | Pure engines with no database or network access: standing, start times, priorities, roster, groups, reserves, loot. |
| `src/clients/` | Everything that talks to the outside: `postgres` (schema, migrate, seed), `discord`, `blizzard`, `wcl`, `http`. |
| `src/bot/` | The Discord bot. It has its own [README](src/bot/README.md). |
| `src/queues/` | The table-backed job runner and its handlers: reminders, weekly checks, integration sweeps. |
| `src/config/` | The app wiring, the environment contract (`env/schema.ts`), the logger and the error handlers. |
| `src/middleware/` | The signed-in viewer and the rate limits. |
| `migrations/` | The SQL migrations, in order. Production has data: a schema change is a new migration, never an edit of an old one. See [database migrations](../../docs/development/migrations.md). |
| `tests/` | Mirrors `src/`. The API tests run against the test database. |
| `security-spec/` | Security tests that must always hold: the session cookie, protected routes, the rate limit. |
| `scripts/` | Hand-run scripts: registering the bot's slash commands, and read-only checks for Battle.net and Warcraft Logs. |
| `policy/` | The locked lint baseline. The lint configuration may not become weaker than it. |

### File roles in a feature

Every file in `src/api/<feature>/` is named `<feature>[-<part>].<role>.ts`, and the lint configuration keeps each
role to its job.

| Role | What it holds |
| --- | --- |
| `routes` | The Elysia routes: paths, schemas and the call into a service. |
| `schemas` | Request and response shapes. They produce the OpenAPI document the web app's client is generated from. |
| `service` | What the feature does, including its database reads and writes. |
| `utils` | Pure helpers for the feature. |
| `types`, `constants` | Types and literal values, each in its own file. |

## Commands

Run these from `apps/api`, or from the repository root with `bun run --cwd apps/api <command>`. The root
`package.json` has shortcuts for the common ones (`bun run dev`, `bun run test`, `bun run db:migrate`).

| Command | What it does |
| --- | --- |
| `bun run dev` | Starts the server and restarts it when a file changes. |
| `bun run start` | Starts the server once. With a built web app, serves it on the same port. |
| `bun run db:migrate` | Applies the migrations to the database in `DATABASE_URL`. |
| `bun run db:seed` | Loads the game data from `data/`: raids, bosses, items, drops, stat weights and best-in-slot lists. |
| `bun run db:dev-seed` | Loads a sample community and upcoming raids. Refused in production. |
| `bun run db:generate` | Writes a new SQL migration from what changed in the Drizzle schema. |
| `bun run bot:register` | Registers the bot's slash commands with Discord. |
| `bun run blizzard:check`, `bun run wcl:check` | Read-only checks of the outside services, for when their keys are set. |
| `bun run lint:fix`, `bun run format` | Fix what Oxlint, ESLint and Prettier can fix. |
| `bun run check` | Typecheck (twice: `tsc` and the native compiler), Oxlint, ESLint, lint-meta, Prettier, knip. |
| `bun run test` | The test suite, on the `raidplanner_test` database. |
| `bun run validate` | `check`, then `test`. This is the server's gate. |

## Database

The local database is its own PostgreSQL 17 cluster on port **54329**, started by `bun run db:init` at the
repository root. It never uses port 5432. Settings are read from the repository root's `.env`; every name is listed
in [`.env.example`](../../.env.example) and declared in `src/config/env/schema.ts`.

## How it is gated

`bun run validate` must pass before a change is done, and CI runs it as the `server` job. The lint configuration is
the contract for layer boundaries, environment access, logging, transactions and test placement. There are no
inline lint exceptions and no warnings: a rule is an error or it is off.

## See also

- [Running the app locally](../../docs/development/running-the-app.md)
- [Testing](../../docs/development/testing.md) and [quality gates](../../docs/development/quality-gates.md)
- [Outside services](../../docs/self-hosting/integrations.md): Battle.net, Warcraft Logs and the reading model
- [How the planner works](../../docs/product/design.md)
