# Discord bot

A user-installed Discord app. It works in the bot's DM with each player: no server is needed.
Nothing here has been run against Discord yet; the tests use the recording fake (`discord-fake-transport.ts`).

## Layout

- `../clients/discord/`: `discord-transport.ts` is the interface for everything the bot does to Discord, and the
  message shape. `discord-client.ts` is the real REST client (no dependencies). `discord-gateway.ts` is the WebSocket
  for button presses, slash commands and typed DMs. `discord-fake-transport.ts` is the recording fake the tests use.
- `core/`: `inbound.ts` turns gateway events into the bot's shape; `bot.ts` takes one inbound event and gives one
  reply; `start.ts` is started from `src/index.ts` only when `DISCORD_BOT_TOKEN` is set.
- `commands/`: the list of slash commands. `handlers/`: slash commands and button presses.
- `messages/`: pure builders (text and buttons). `data/`: the only reads from the database here, one file per
  kind of read.
- `compose/`: one outbox row to one message, one composer per kind. `outbox/`: delivery (claims with a lease,
  quiet hours, retries, permanent failures, offer expiry, raid cards).
- `reading/`: the model step for typed text (prompt, schema, validation, OpenRouter adapter, limits). Without a
  model key the bot offers buttons only.
- `../../scripts/discord/discord-register.ts`: `bun run bot:register` (in `apps/api`) registers the slash commands
  (user-install, DM contexts).

## Rules that matter

- The player is always the one who pressed: resolved from the Discord user id. A `custom_id` only
  names the action and its arguments. Unknown users get a sign-in reply.
- Buttons and commands call the same services as the HTTP routes (`api/standing`, `api/loot`,
  `api/attendance`, `api/availability`).
- Quiet hours (22:00 to 08:00 in the player's zone) defer messages, except a replacement offer for a
  raid that starts the same local day.
