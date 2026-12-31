# Outside services (optional integrations)

The home Discord server comes first: without it the bot cannot message most players. Then three outside sources
are built but off until their keys exist. Each is written against an interface with a fake in
the tests, reads its keys from the environment, and does nothing when its keys are absent. None has been called with
real credentials yet.

Keys go in `.env` (names in `.env.example`; never commit values). Bun reads `.env` only from the directory it
runs in, so the check commands load `../../.env` themselves. A running server needs its environment set the same way,
for example `bun --env-file=../../.env src/index.ts` from `apps/api`.

## The home Discord server (so the bot can message players)

Discord lets a bot send a direct message only to someone it shares a server with. Signing in with Discord does not
put a player in any server, so a bot on its own reaches almost nobody. The fix is a Discord server of your own, the
home server, that sign-in adds every player to. It needs no channels and nobody has to talk in it.

1. Create a Discord server (the plus at the bottom of Discord's server list). Leave Onboarding and membership
   screening off, so new members are full members at once.
2. Add your bot to it with the **Create Invite** permission. In the Discord developer portal, under OAuth2, URL
   Generator: tick the scope `bot` and the permission "Create Instant Invite", open the address it writes, and pick
   the server. The same address by hand: `https://discord.com/oauth2/authorize?client_id=<DISCORD_CLIENT_ID>&scope=bot&permissions=1`.
3. Copy the server's id into `DISCORD_HOME_GUILD_ID`: with Developer Mode on in Discord (Settings, Advanced),
   right-click the server and choose Copy Server ID. Restart the server.

Nothing changes in the developer portal's redirect addresses, and no scope needs Discord's approval.

What the setting does:

- Sign-in asks Discord for `identify guilds.join` (it was `identify`). Discord's consent page then also says the app
  can join servers for the player, and the sign-in pages say why in one line.
- After the code is traded, the server calls Discord's Add Guild Member
  (`PUT /guilds/{guild.id}/members/{user.id}`, the bot's token in the header, the player's access token in the body).
  The player's token is used for that one call and is not stored. A player who cannot be added still signs in; the
  reason is kept on the player (`users.home_server_error`) and logged as `auth.home_server.join_failed`.
- A member who signed in before the setting existed is sent through Discord once, by the site, the next time they
  open any page, and comes back to that page. After a try that did not work the site waits seven days before it
  sends them again by itself; after a "no" on Discord it never does. They can always press "Reconnect Discord".
- When a player is added, the raid news the bot could not deliver to them is queued again: the latest per raid, for
  raids that have not started.
- A player the bot cannot reach is told so on every page, and leaders see how many players that is.

With `DISCORD_HOME_GUILD_ID` empty, none of this happens: sign-in asks for `identify` only and adds nobody anywhere,
and the bot reaches only players who share a server with it some other way.

Every message that will never arrive is logged once as `bot.delivery.failed`, with the player's id, the kind of
message and Discord's error code (50007: cannot send messages to this user; 50278: no shared server). The code is
also kept on the message (`outbox.discord_error_code`).

## Battle.net profile (gear score, raid entry quests)

- Code: `apps/api/src/clients/blizzard/` (the client), `apps/api/src/lib/blizzard/` (mapping); job handlers in
  `apps/api/src/queues/integration-sweeps.jobs.ts`.
- Keys: `BLIZZARD_CLIENT_ID`, `BLIZZARD_CLIENT_SECRET` (a client made in the Battle.net developer portal).
- Runs when a character is saved, and weekly (`blizzard-sweep`, booked at start-up only when the keys exist). Equipped
  items go to `character_equipment` (every row) and matched ones to `character_items`. Gear score comes from those items
  through `apps/api/src/lib/gear/gear.ts`.
- Finished quests say whether a character can enter a raid that asks for a quest chain (`entry_quests` in
  `data/raids.json`): progress goes to `character_raid_entry` and shows on the raid's page. A character that was never
  read has no row and is shown as neither ready nor not.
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
