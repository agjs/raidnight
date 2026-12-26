import {
  type ICommandSpec,
  type Inbound,
  type IOutMessage,
  type IReply,
  type ITransport,
} from "./discord-transport.types";

export type LogEntry =
  | {
      via: "send" | "edit";
      discordUserId: string;
      channelId: string;
      messageId: string;
      message: IOutMessage;
    }
  | {
      via: "respond";
      discordUserId: string;
      event: Extract<Inbound, { type: "command" | "button" }>;
      reply: IReply;
    };

export class FakeTransport implements ITransport {
  log: LogEntry[] = [];
  commands: ICommandSpec[] | null = null;
  // errors thrown by the next calls to send() and openDm(), in order
  failSends: Error[] = [];
  failDms: Error[] = [];
  // messages the bot took away, as "channel/message"
  removed: string[] = [];
  private messageCounter = 0;

  // a failure is queued per call: the next call takes it and is refused with it
  openDm(discordUserId: string): Promise<string> {
    const failure = this.failDms.shift();

    return failure
      ? Promise.reject(failure)
      : Promise.resolve(`dm-${discordUserId}`);
  }

  send(channelId: string, message: IOutMessage): Promise<string> {
    const failure = this.failSends.shift();

    if (failure) {
      return Promise.reject(failure);
    }

    this.messageCounter += 1;
    const messageId = `msg-${this.messageCounter}`;

    this.log.push({
      via: "send",
      discordUserId: userOf(channelId),
      channelId,
      messageId,
      message,
    });

    return Promise.resolve(messageId);
  }

  edit(
    channelId: string,
    messageId: string,
    message: IOutMessage
  ): Promise<void> {
    this.log.push({
      via: "edit",
      discordUserId: userOf(channelId),
      channelId,
      messageId,
      message,
    });

    return Promise.resolve();
  }

  remove(channelId: string, messageId: string): Promise<void> {
    this.removed.push(`${channelId}/${messageId}`);

    return Promise.resolve();
  }

  respond(
    event: Extract<Inbound, { type: "command" | "button" }>,
    reply: IReply
  ): Promise<void> {
    this.log.push({
      via: "respond",
      discordUserId: event.discordUserId,
      event,
      reply,
    });

    return Promise.resolve();
  }

  registerCommands(commands: ICommandSpec[]): Promise<void> {
    this.commands = commands;

    return Promise.resolve();
  }

  // Everything the bot said to one Discord user, in order: DMs, edits and replies to their presses.
  messagesFor(discordUserId: string): IOutMessage[] {
    return this.log
      .filter((entry) => entry.discordUserId === discordUserId)
      .map((entry) =>
        entry.via === "respond" ? entry.reply.message : entry.message
      );
  }

  lastFor(discordUserId: string): IOutMessage | undefined {
    return this.messagesFor(discordUserId).at(-1);
  }

  // The last reply to a press or command (not DMs), for checking update-vs-new behaviour.
  lastResponse(): Extract<LogEntry, { via: "respond" }> | undefined {
    return this.log.findLast(
      (entry): entry is Extract<LogEntry, { via: "respond" }> =>
        entry.via === "respond"
    );
  }
}

// DMs are "dm-<discord id>"; a channel id maps back to the user.
function userOf(channelId: string): string {
  return channelId.replace(/^dm-/, "");
}
