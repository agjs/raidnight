# Discord bot

A user-installed Discord app that works in its direct messages with each player. Discord delivers a bot's direct
message only to someone who shares a server with it, so the bot also sits in one server of the install's own, the
home server (`DISCORD_HOME_GUILD_ID`), which sign-in adds every player to. Setting it up is in
[outside services](../../../../docs/self-hosting/integrations.md).

It starts with the server when `DISCORD_BOT_TOKEN` is set. Without the token the server runs without the bot.
Nothing here has been run against Discord yet; the tests use the recording fake (`discord-fake-transport.ts`).

## Layout

| Path        | What it holds                                                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `core/`     | `inbound.ts` turns gateway events into the bot's shape, `bot.ts` takes one inbound event and gives one reply, `start.ts` starts the bot from `src/index.ts`. |
| `commands/` | The list of slash commands.                                                                                                                                  |
| `handlers/` | What each slash command and button press does.                                                                                                               |
| `messages/` | Pure builders for text and buttons.                                                                                                                          |
| `data/`     | The only database reads in the bot, one file per kind of read.                                                                                               |
| `compose/`  | Turns one outbox row into one message, with one composer per kind.                                                                                           |
| `outbox/`   | Delivery: claims with a lease, quiet hours, retries, permanent failures (kept with Discord's error code and logged), offer expiry, raid cards.               |
| `reading/`  | The model step for typed text: prompt, schema, validation, the OpenRouter adapter, limits. Without a model key the bot offers buttons only.                  |

The Discord client itself is in `src/clients/discord/`:

| File                        | What it is                                                                   |
| --------------------------- | ---------------------------------------------------------------------------- |
| `discord-transport.ts`      | The interface for everything the bot does to Discord, and the message shape. |
| `discord-client.ts`         | The real REST client, with no dependencies.                                  |
| `discord-gateway.ts`        | The WebSocket for button presses, slash commands and typed messages.         |
| `discord-fake-transport.ts` | The recording fake the tests use.                                            |

## Register the slash commands

Run this once from `apps/api`, after the token is set. It registers the commands for user install and direct messages.

```sh
bun run bot:register
```

## Rules that matter

- **The player is always the one who pressed.** They are resolved from the Discord user id. A `custom_id` only
  names the action and its arguments. Unknown users get a sign-in reply.
- **One set of services.** Buttons and commands call the same services as the HTTP routes (`api/standing`,
  `api/loot`, `api/attendance`, `api/availability`).
- **Quiet hours.** Messages wait between 22:00 and 08:00 in the player's time zone, except a replacement offer for
  a raid that starts the same local day, the reminder an hour before a raid, and the reserves lock at its start.
- **Nothing stale.** A message that waited is written from the raid as it stands when it goes out: a player who
  signed up meanwhile gets their signed-up card, and news about a raid that is over is not sent.

## See also

- [The server](../../README.md)
- [Outside services](../../../../docs/self-hosting/integrations.md), for the reading model
- [How the planner works](../../../../docs/product/design.md)
