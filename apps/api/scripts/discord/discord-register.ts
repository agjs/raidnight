import { COMMANDS } from "../../src/bot/commands/commands-list";
import { DiscordHttp } from "../../src/clients/discord/discord-client";
import { env } from "../../src/config/env";
import { hasText } from "../../src/clients/http/values.utils";

if (!hasText(env.DISCORD_BOT_TOKEN) || !hasText(env.DISCORD_CLIENT_ID)) {
  console.error("Set DISCORD_BOT_TOKEN and DISCORD_CLIENT_ID in .env first.");
  process.exit(2);
}

await new DiscordHttp(
  env.DISCORD_BOT_TOKEN,
  env.DISCORD_CLIENT_ID
).registerCommands(COMMANDS);

const names = COMMANDS.map((command) => `/${command.name}`).join(" ");

console.log(`registered ${COMMANDS.length} commands: ${names}`);
