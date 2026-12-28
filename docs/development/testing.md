# Testing the app

The test commands for the server and the web app, and what the tests cover.

From the repository root, after `bun install`:

- `bun run test`: the server's domain engines and API tests, against the `raidplanner_test` database (port 54329).
- `cd apps/api && bun run check`: typecheck, the native TypeScript check, Oxlint with the type-aware rules, ESLint with the project's plugins, lint-meta, Prettier and knip.
- `cd apps/ui && bun run validate`: the generated API schema is current, then the same checks, the tests and the build.

What the tests cover: the mapping and the outside-service clients against a fake fetch (token, expiry, 401 retry, 404,
429, GraphQL errors), the database writes, the bot's reader, and the job functions with no keys (no calls, no writes).

## The sample and the clock

The API tests run on the sample community of `db:dev-seed`. Its raids are placed from the moment it is written
(`apps/api/src/clients/postgres/dev-seed/dev-seed.calendar.ts`): each keeps its weekday and hour, moved by whole
weeks. A test's first sample raid is always two to nine days ahead and the record is always over, so the suite does
not depend on the hour or weekday it runs at. A developer's sample is the week they are in.

A test that needs a raid at a set distance from now (inside the last twelve hours, more than two weeks away) sets that
raid's start itself. A test that names a calendar day works it out from today.

Nothing here has run against real Discord. Sign-in with Discord and the bot are tested through a fake transport.

The gates that must pass before a change is done are in [quality-gates.md](quality-gates.md).
