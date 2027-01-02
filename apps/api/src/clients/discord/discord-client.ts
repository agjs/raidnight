import { API } from "./discord-client.constants";
import { type IUpload } from "./discord-client.types";
import { TransportError } from "./discord-transport";
import {
  type Button,
  type ICard,
  type ICommandSpec,
  type Inbound,
  type IOutMessage,
  type IReply,
  type ITransport,
} from "./discord-transport.types";
import { logger } from "../../config/logger";
import { fieldOf, hasText } from "../http/values.utils";
import { sleep } from "../http/sleep.utils";

const API_COMPONENT_ROW = 1;
const API_BUTTON = 2;
const API_TEXT = 10;
const API_SECTION = 9;
const API_THUMBNAIL = 11;
const API_SEPARATOR = 14;
const API_CONTAINER = 17;

const BUTTON_STYLE_PRIMARY = 1;
const BUTTON_STYLE_SECONDARY = 2;
const BUTTON_STYLE_SUCCESS = 3;
const BUTTON_STYLE_DANGER = 4;
const BUTTON_STYLE_LINK = 5;

const COMPONENTS_V2_FLAG = 1 << 15;
const NEW_MESSAGE_CALLBACK = 4;
const UPDATE_MESSAGE_CALLBACK = 7;
const MAX_RETRY_SECONDS = 10;
const DEFAULT_RETRY_SECONDS = 1;
const BAD_REQUEST = 400;
const TOO_MANY_REQUESTS = 429;
const ALLOWED_THUMBNAIL_NAME = /^[a-z0-9-]+\.jpg$/;

// Discord button styles 3 and 4 distinguish confirmation from refusal.
function actionStyle(button: Extract<Button, { kind: "action" }>) {
  if (button.tone === "success") {
    return BUTTON_STYLE_SUCCESS;
  }

  if (button.tone === "danger") {
    return BUTTON_STYLE_DANGER;
  }

  return button.primary === true
    ? BUTTON_STYLE_PRIMARY
    : BUTTON_STYLE_SECONDARY;
}

function buttonComponent(button: Button) {
  return button.kind === "link"
    ? {
        type: API_BUTTON,
        style: BUTTON_STYLE_LINK,
        label: button.label,
        url: button.url,
      }
    : {
        type: API_BUTTON,
        style: actionStyle(button),
        label: button.label,
        custom_id: button.id,
      };
}

function buttonRows(message: IOutMessage) {
  return message.rows.map((row) => ({
    type: API_COMPONENT_ROW,
    components: row.map(buttonComponent),
  }));
}

/** The message as plain text with buttons under it. Used when Discord refuses the laid-out form. */
export function toPlainMessage(message: IOutMessage) {
  return { content: message.content, components: buttonRows(message) };
}

const textBlock = (content: string) => ({ type: API_TEXT, content });

const separator = (divider: boolean) => ({
  type: API_SEPARATOR,
  divider,
  spacing: 1,
});

function headingText(card: ICard): string {
  const note = hasText(card.note) ? `\n-# ${card.note}` : "";

  return `### ${card.title}${note}`;
}

/** The heading, with the card's picture beside it when it is sent with one. */
function headingBlock(card: ICard, withThumb: boolean) {
  const url =
    withThumb && hasText(card.thumb)
      ? `attachment://${encodeURIComponent(card.thumb)}`
      : null;

  return illustratedText(headingText(card), url);
}

function illustratedText(text: string, url: string | null) {
  const heading = textBlock(text);

  if (url === null) {
    return heading;
  }

  return {
    type: API_SECTION,
    components: [heading],
    accessory: {
      type: API_THUMBNAIL,
      media: { url },
    },
  };
}

/** Each label is a small line over its value, so values line up whatever the label's length. */
function labelLines(card: ICard) {
  return (card.lines ?? []).map(
    (line) => `-# ${line.label.toUpperCase()}\n${line.value}`
  );
}

function cardBody(card: ICard, withThumb: boolean): unknown[] {
  const body: unknown[] = [headingBlock(card, withThumb)];

  if (hasText(card.text)) {
    body.push(textBlock(card.text));
  }

  const lines = labelLines(card);

  if (lines.length > 0) {
    body.push(separator(true), textBlock(lines.join("\n")));
  }

  return body;
}

/*
 * The message as one framed block (Discord's "components v2": container 17, text 10, separator 14, section 9 with a
 * thumbnail 11), so it has room around it and its buttons sit inside the frame. A card gets a heading and label
 * lines. withThumb: the card's picture is uploaded with the message and shown beside the heading.
 */
export function toDiscordMessage(message: IOutMessage, withThumb = false) {
  const body = message.card
    ? cardBody(message.card, withThumb)
    : [textBlock(message.content)];
  const rows = buttonRows(message);

  if (rows.length > 0) {
    body.push(separator(false), ...rows);
  }

  return {
    flags: COMPONENTS_V2_FLAG,
    components: [{ type: API_CONTAINER, components: body }],
  };
}

// A classic embed keeps the item icon small and inline with its name.
export function embedMessage(message: IOutMessage) {
  const embed = message.embed;

  if (!embed) {
    return toPlainMessage(message);
  }

  return {
    content: "",
    embeds: [
      {
        author: {
          name: embed.heading,
          ...(embed.icon === null ? {} : { icon_url: embed.icon }),
        },
        description: embed.description,
        color: embed.colour,
        ...(embed.footer === undefined
          ? {}
          : { footer: { text: embed.footer } }),
      },
    ],
    components: buttonRows(message),
    allowed_mentions: { parse: [] },
  };
}

// A request that carries one file: Discord takes the JSON as "payload_json" and the file as "files[0]".
function withFile(body: unknown, upload: IUpload): FormData {
  const form = new FormData();

  form.set("payload_json", JSON.stringify(body));
  form.set("files[0]", upload.file, upload.name);

  return form;
}

function requestBody(body: unknown, upload: IUpload | null) {
  if (body === undefined) {
    return undefined;
  }

  return upload ? withFile(body, upload) : JSON.stringify(body);
}

function requestHeaders(
  token: string,
  upload: IUpload | null
): Record<string, string> {
  const authorization = `Bot ${token}`;

  return upload
    ? { authorization }
    : { authorization, "content-type": "application/json" };
}

/** Discord's retry_after, in seconds, capped so one call cannot stall the process for long. */
function retryDelayMs(body: unknown): number {
  const seconds = Number(fieldOf(body, "retry_after") ?? DEFAULT_RETRY_SECONDS);

  return Math.min(seconds, MAX_RETRY_SECONDS) * 1000;
}

function errorCodeOf(body: unknown): number | undefined {
  const code = fieldOf(body, "code");

  return typeof code === "number" ? code : undefined;
}

const MAX_DETAIL = 600;

// Discord's own account of a refused request, cut short for the log.
function errorDetailOf(body: unknown): string | undefined {
  const said = fieldOf(body, "errors") ?? fieldOf(body, "message");

  return said === undefined || said === null
    ? undefined
    : JSON.stringify(said).slice(0, MAX_DETAIL);
}

function isMalformed(err: unknown): err is TransportError {
  return err instanceof TransportError && err.status === BAD_REQUEST;
}

function idOf(body: unknown): string {
  const id = fieldOf(body, "id");

  if (typeof id !== "string") {
    throw new TransportError(0, undefined, "Discord response has no id");
  }

  return id;
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();

  return text !== "" ? JSON.parse(text) : null;
}

export class DiscordHttp implements ITransport {
  // artDir: where card pictures are read from (the built web app). Without it cards go out without pictures.
  constructor(
    private readonly token: string,
    private readonly appId: string,
    private readonly fetchFn: typeof fetch = fetch,
    private readonly artDir: string | null = null
  ) {}

  private sendOnce(
    method: string,
    path: string,
    body: unknown,
    upload: IUpload | null
  ): Promise<Response> {
    return this.fetchFn(API + path, {
      method,
      headers: requestHeaders(this.token, upload),
      body: requestBody(body, upload),
    });
  }

  /** One retry after a rate limit; a second rate limit is returned as the failure it is. */
  private async call(
    method: string,
    path: string,
    body?: unknown,
    upload: IUpload | null = null
  ): Promise<unknown> {
    const res = await this.sendOnce(method, path, body, upload);

    if (res.status === TOO_MANY_REQUESTS) {
      const rateBody: unknown = await res.json().catch(() => null);

      await sleep(retryDelayMs(rateBody));

      return this.callWithoutRetry(method, path, body, upload);
    }

    return this.readResult(res, method, path);
  }

  private async callWithoutRetry(
    method: string,
    path: string,
    body: unknown,
    upload: IUpload | null
  ): Promise<unknown> {
    const res = await this.sendOnce(method, path, body, upload);

    return this.readResult(res, method, path);
  }

  private async readResult(
    res: Response,
    method: string,
    path: string
  ): Promise<unknown> {
    const json = await parseBody(res);

    if (!res.ok) {
      throw new TransportError(
        res.status,
        errorCodeOf(json),
        `${method} ${path} failed with ${res.status}`,
        errorDetailOf(json)
      );
    }

    return json;
  }

  /*
   * Sends the laid-out form, with the card's picture when there is one. If Discord says the request is malformed
   * (400) it is sent again without the picture, and only then as plain text, so a message is never lost to its
   * layout. A reply that updates a laid-out message cannot become plain text, so the step between matters.
   */
  private async laidOut(
    message: IOutMessage,
    send: (body: unknown, upload: IUpload | null) => Promise<unknown>
  ): Promise<unknown> {
    if (message.embed) {
      try {
        return await send(embedMessage(message), null);
      } catch (error) {
        if (!isMalformed(error)) {
          throw error;
        }

        // A whole cart can fit in an embed but exceed the plain message limit.
        if (message.content.length > 2000) {
          return send(
            embedMessage({
              ...message,
              embed: { ...message.embed, icon: null },
            }),
            null
          );
        }

        return send(
          {
            ...toPlainMessage(message),
            embeds: [],
            allowed_mentions: { parse: [] },
          },
          null
        );
      }
    }

    const upload = await this.pictureOf(message);
    const tries: (() => Promise<unknown>)[] = [
      () => send(toDiscordMessage(message, upload !== null), upload),
      ...(upload === null
        ? []
        : [() => send(toDiscordMessage(message, false), null)]),
    ];

    for (const attempt of tries) {
      try {
        return await attempt();
      } catch (err) {
        if (!isMalformed(err)) {
          throw err;
        }

        logger.warn("Discord refused the laid-out message", {
          event: "discord.laid_out_refused",
          discordErrorCode: err.code ?? null,
          detail: err.detail ?? null,
        });
      }
    }

    return send(toPlainMessage(message), null);
  }

  private async pictureOf(message: IOutMessage): Promise<IUpload | null> {
    const name = message.card?.thumb;

    if (
      !hasText(name) ||
      !hasText(this.artDir) ||
      !ALLOWED_THUMBNAIL_NAME.test(name)
    ) {
      return null;
    }

    const file = Bun.file(`${this.artDir}/${name}`);

    return (await file.exists()) ? { name, file } : null;
  }

  async openDm(discordUserId: string): Promise<string> {
    const channel = await this.call("POST", "/users/@me/channels", {
      recipient_id: discordUserId,
    });

    return idOf(channel);
  }

  async send(channelId: string, message: IOutMessage): Promise<string> {
    const sent = await this.laidOut(message, (body, upload) =>
      this.call(
        "POST",
        `/channels/${encodeURIComponent(channelId)}/messages`,
        body,
        upload
      )
    );

    return idOf(sent);
  }

  async edit(
    channelId: string,
    messageId: string,
    message: IOutMessage
  ): Promise<void> {
    await this.laidOut(message, (body, upload) =>
      this.call(
        "PATCH",
        `/channels/${encodeURIComponent(channelId)}/messages/${encodeURIComponent(messageId)}`,
        body,
        upload
      )
    );
  }

  async remove(channelId: string, messageId: string): Promise<void> {
    await this.call(
      "DELETE",
      `/channels/${encodeURIComponent(channelId)}/messages/${encodeURIComponent(messageId)}`
    );
  }

  async respond(
    event: Extract<Inbound, { type: "command" | "button" }>,
    reply: IReply
  ): Promise<void> {
    const callbackType =
      reply.mode === "update" ? UPDATE_MESSAGE_CALLBACK : NEW_MESSAGE_CALLBACK;

    await this.laidOut(reply.message, (data, upload) =>
      this.call(
        "POST",
        `/interactions/${encodeURIComponent(event.interactionId)}/${encodeURIComponent(event.token)}/callback`,
        { type: callbackType, data },
        upload
      )
    );
  }

  // Bulk overwrite of the global commands. User-installed only; usable in the bot's DM and private channels.
  async registerCommands(commands: ICommandSpec[]): Promise<void> {
    await this.call(
      "PUT",
      `/applications/${encodeURIComponent(this.appId)}/commands`,
      commands.map((command) => ({
        name: command.name,
        description: command.description,
        type: 1,
        integration_types: [1],
        contexts: [1, 2],
      }))
    );
  }
}
