# Outside services (optional integrations)

Three outside sources are built but off until their keys exist. Each is written against an interface with a fake in
the tests, reads its keys from the environment, and does nothing when its keys are absent. None has been called with
real credentials yet.

Keys go in `.env` (names in `.env.example`; never commit values). Bun reads `.env` only from the directory it
runs in, so the check commands load `../../.env` themselves. A running server needs its environment set the same way,
for example `bun --env-file=../../.env src/index.ts` from `apps/api`.

## Battle.net profile (gear score)

- Code: `apps/api/src/clients/blizzard/` (the client), `apps/api/src/lib/blizzard/` (mapping); job handlers in
  `apps/api/src/queues/integration-sweeps.jobs.ts`.
- Keys: `BLIZZARD_CLIENT_ID`, `BLIZZARD_CLIENT_SECRET` (a client made in the Battle.net developer portal).
- Runs when a character is saved, and weekly (`blizzard-sweep`, booked at start-up only when the keys exist). Equipped
  items go to `character_equipment` (every row) and matched ones to `character_items`. Gear score comes from those items
  through `apps/api/src/lib/gear/gear.ts`.
- Check (read only): `bun run blizzard:check <us|eu|kr|tw> <first-name> <surname>`, from the repository root.
- To prove with keys: the namespace and paths, the equipment JSON shape, that item ids match our `items.id` (the check
  prints the unmatched count), the rate limit, and whether the terms allow keeping character data.

## Warcraft Logs (results and attendance)

- Code: `apps/api/src/clients/wcl/` (the client), `apps/api/src/lib/wcl/` (mapping); leader route in
  `apps/api/src/api/wcl/wcl.routes.ts`; job handlers in `apps/api/src/queues/integration-sweeps.jobs.ts`.
- Keys: `WCL_CLIENT_ID`, `WCL_CLIENT_SECRET`. `WCL_HOST` defaults to the Forever host. A new key needs "Use New
  Limits" clicked on the profile page first, or it answers 401.
- Optional `WCL_SERVER_SLUG` and `WCL_SERVER_REGION` let the sweep find a raid's report from the rostered characters'
  recent reports. Without them, a leader pastes the report code.
- Leader route: `PUT /api/lead/raids/:id/log-report` with `{"code": "..."}` (a code or a link). `GET` shows the code,
  last sync and last error.
- Sweep (`wcl-sweep`, every six hours while keys exist) covers raids started in the last 14 days. Results go to
  `log_results`. Attendance is inserted only where a player appears in the log and no attendance row exists, so a
  leader's or a player's own mark is never overwritten.
- The "results in logs" factor is the average boss rank over the last six weeks, 0 to 1 (`logsFactor`).
- Check (read only): `bun run wcl:check <report-code>`, from the repository root.
- To prove with keys: the host and token path, the GraphQL query shapes, the rankings JSON layout (a guess today),
  that players are matched by first name (matching also accepts "First Surname" and "First-Surname"), the server slug
  and region, whether rankings are served at all, the points budget, and the terms for storing rankings.

## Typed messages in the bot's direct messages (reading)

- Code: `apps/api/src/bot/reading/`: `reading.ts` (prompt, schema, validation), `reading-model.ts` (the model call),
  `free-text.ts` (context and confirmation buttons).
- Key: `OPENROUTER_API_KEY`. The model is set by `READING_MODEL`. The call forces a tool call and only providers that
  keep data out of training are used. Output is validated on our side.
- The reader can produce only: a standing answer for a listed raid, an availability day with hours or a day off (this
  week only), a command question, or "not understood". Nothing is saved from the text: the bot shows the reading as
  buttons and the existing buttons save it. Without the key the bot shows its buttons as before.
- Tests: `cd apps/api && bun test tests/bot/reading` (uses a fake model).
- To prove: the model name and forced tool choice are accepted for the account, and reply quality on real messages.
