/*
 * Everything the bot does to Discord goes through this interface. Two implementations: the HTTP and
 * gateway client (discord-http.ts, gateway.ts) and the recording fake used by the tests.
 */
export type Button =
  | {
      kind: "action";
      id: string;
      label: string;
      primary?: boolean;
      tone?: "success" | "danger";
    }
  | { kind: "link"; url: string; label: string };

/*
 * A message laid out as a card: a heading, a quiet line under it, a sentence or two, small labels each over its
 * value. thumb is the file name of a small picture shown beside the heading.
 */
export interface ICard {
  title: string;
  note?: string;
  text?: string;
  lines?: { label: string; value: string }[];
  thumb?: string;
}

// content is the message in plain words. card, when given, is how it is laid out in Discord.
export interface IOutMessage {
  content: string;
  rows: Button[][];
  card?: ICard;
  embed?: {
    heading: string;
    description: string;
    icon: string | null;
    colour: number;
    footer?: string;
  };
}

// "new" posts a message; "update" replaces the message the button was on.
export interface IReply {
  mode: "new" | "update";
  message: IOutMessage;
}

export type Inbound =
  | {
      type: "command";
      interactionId: string;
      token: string;
      discordUserId: string;
      channelId: string;
      name: string;
    }
  | {
      type: "button";
      interactionId: string;
      token: string;
      discordUserId: string;
      channelId: string;
      messageId: string;
      customId: string;
    }
  | {
      type: "text";
      discordUserId: string;
      channelId: string;
      messageId: string;
      content: string;
    };

export interface ICommandSpec {
  name: string;
  description: string;
}

export interface ITransport {
  openDm: (discordUserId: string) => Promise<string>;
  send: (channelId: string, message: IOutMessage) => Promise<string>;
  edit: (
    channelId: string,
    messageId: string,
    message: IOutMessage
  ) => Promise<void>;
  /** Takes one of the bot's own messages away. */
  remove: (channelId: string, messageId: string) => Promise<void>;
  respond: (
    event: Extract<Inbound, { type: "command" | "button" }>,
    reply: IReply
  ) => Promise<void>;
  registerCommands: (commands: ICommandSpec[]) => Promise<void>;
}
