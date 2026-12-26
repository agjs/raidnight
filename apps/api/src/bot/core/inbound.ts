import { type Inbound } from "../../clients/discord/discord-transport.types";

// The gateway event names the bot reads.
const GATEWAY_EVENT = {
  messageCreate: "MESSAGE_CREATE",
  interactionCreate: "INTERACTION_CREATE",
} as const;

// Interaction types: a slash command and a button press.
const INTERACTION_TYPE = {
  command: 2,
  button: 3,
} as const;

type IRecord = Record<string, unknown>;

// Gateway payloads are untrusted: anything that is not a plain object reads as empty.
function isRecord(value: unknown): value is IRecord {
  return typeof value === "object" && value !== null;
}

function recordOf(value: unknown): IRecord {
  return isRecord(value) ? value : {};
}

function textOf(value: unknown): string {
  return typeof value === "string" ? value : "";
}

// Gateway event to the bot's shape. Null for every event the bot does not act on.
export function toInbound(type: string, data: unknown): Inbound | null {
  const payload = recordOf(data);

  if (type === GATEWAY_EVENT.messageCreate) {
    return messageInbound(payload);
  }

  return type === GATEWAY_EVENT.interactionCreate
    ? interactionInbound(payload)
    : null;
}

// DMs only, and never the bot's own messages.
function messageInbound(payload: IRecord): Inbound | null {
  const author = recordOf(payload.author);

  if (payload.channel_type !== 1 || author.bot === true) {
    return null;
  }

  return {
    type: "text",
    discordUserId: textOf(author.id),
    channelId: textOf(payload.channel_id),
    messageId: textOf(payload.id),
    content: textOf(payload.content),
  };
}

// A slash command (type 2) or a button press (type 3). Anything else is not for the bot.
function interactionInbound(payload: IRecord): Inbound | null {
  const user = recordOf(payload.user ?? recordOf(payload.member).user);
  const discordUserId = textOf(user.id);

  if (discordUserId === "") {
    return null;
  }

  const base = {
    interactionId: textOf(payload.id),
    token: textOf(payload.token),
    discordUserId,
    channelId: textOf(payload.channel_id),
  };

  if (payload.type === INTERACTION_TYPE.command) {
    return {
      type: "command",
      ...base,
      name: textOf(recordOf(payload.data).name),
    };
  }

  if (payload.type === INTERACTION_TYPE.button) {
    return {
      type: "button",
      ...base,
      messageId: textOf(recordOf(payload.message).id),
      customId: textOf(recordOf(payload.data).custom_id),
    };
  }

  return null;
}
