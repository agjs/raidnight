import {
  type IGuildChannels,
  type IGuildChannelsConfig,
} from "./discord-channels.types";
import { API } from "./discord-client.constants";
import { TransportError } from "./discord-transport";
import { type FetchLike } from "../http/http-client.types";
import { fieldOf } from "../http/values.utils";

const TIMEOUT_MS = 15_000;
const NOT_FOUND = 404;
const TEXT_CHANNEL = 0;
const OVERWRITE_ROLE = 0;
const OVERWRITE_MEMBER = 1;
// Discord's permission bits, as the decimal strings its API takes
const VIEW_CHANNEL = String(1 << 10);
const VIEW_AND_SEND = String((1 << 10) | (1 << 11));
const NO_PERMISSIONS = "0";

interface IAnswer {
  status: number;
  body: unknown;
}

function idOf(body: unknown, what: string): string {
  const id = fieldOf(body, "id");

  if (typeof id !== "string") {
    throw new TransportError(0, undefined, `Discord sent no id for ${what}`);
  }

  return id;
}

function codeOf(body: unknown): number | undefined {
  const code = fieldOf(body, "code");

  return typeof code === "number" ? code : undefined;
}

function refusal(method: string, what: string, answer: IAnswer): Error {
  return new TransportError(
    answer.status,
    codeOf(answer.body),
    `${method} ${what} failed with ${answer.status}`
  );
}

/** The private channel's doors: closed to everyone, open to the community's role and to the bot itself. */
function overwritesOf(config: IGuildChannelsConfig, roleId: string) {
  return [
    // in Discord the role named @everyone has the server's own id
    { id: config.guildId, type: OVERWRITE_ROLE, deny: VIEW_CHANNEL },
    { id: roleId, type: OVERWRITE_ROLE, allow: VIEW_CHANNEL },
    { id: config.botUserId, type: OVERWRITE_MEMBER, allow: VIEW_AND_SEND },
  ];
}

export function createGuildChannels(
  config: IGuildChannelsConfig,
  fetchFn: FetchLike = fetch
): IGuildChannels {
  const guild = `/guilds/${encodeURIComponent(config.guildId)}`;

  async function call(
    method: string,
    path: string,
    body?: unknown
  ): Promise<IAnswer> {
    const res = await fetchFn(API + path, {
      method,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        authorization: `Bot ${config.botToken}`,
        "content-type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    const parsed: unknown = text === "" ? null : JSON.parse(text);

    return { status: res.ok ? 0 : res.status, body: parsed };
  }

  function rolePath(discordUserId: string, roleId: string): string {
    return `${guild}/members/${encodeURIComponent(discordUserId)}/roles/${encodeURIComponent(roleId)}`;
  }

  return {
    async createRole(name) {
      const answer = await call("POST", `${guild}/roles`, {
        name,
        permissions: NO_PERMISSIONS,
        mentionable: false,
      });

      if (answer.status !== 0) {
        throw refusal("POST", "a role", answer);
      }

      return idOf(answer.body, "the role");
    },

    async createChannel(name, roleId) {
      const answer = await call("POST", `${guild}/channels`, {
        name,
        type: TEXT_CHANNEL,
        permission_overwrites: overwritesOf(config, roleId),
      });

      if (answer.status !== 0) {
        throw refusal("POST", "a channel", answer);
      }

      return idOf(answer.body, "the channel");
    },

    async addRole(discordUserId, roleId) {
      const answer = await call("PUT", rolePath(discordUserId, roleId));

      if (answer.status === NOT_FOUND) {
        return false;
      }

      if (answer.status !== 0) {
        throw refusal("PUT", "a member's role", answer);
      }

      return true;
    },

    async removeRole(discordUserId, roleId) {
      const answer = await call("DELETE", rolePath(discordUserId, roleId));

      if (answer.status !== 0 && answer.status !== NOT_FOUND) {
        throw refusal("DELETE", "a member's role", answer);
      }
    },

    async say(channelId, content, mention) {
      const answer = await call(
        "POST",
        `/channels/${encodeURIComponent(channelId)}/messages`,
        {
          content,
          allowed_mentions: { users: mention === undefined ? [] : [mention] },
        }
      );

      if (answer.status !== 0) {
        throw refusal("POST", "a channel message", answer);
      }
    },
  };
}
