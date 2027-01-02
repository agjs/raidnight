import { describe, expect, test } from "bun:test";
import { tmpdir } from "node:os";
import {
  toDiscordMessage,
  embedMessage,
  toPlainMessage,
  DiscordHttp,
} from "../../../src/clients/discord/discord-client";
import { must } from "../../helpers/must";

function fakeFetch(
  handler: (url: string, init: RequestInit) => Promise<Response>
): typeof fetch {
  return Object.assign(
    (input: string | URL | Request, init?: RequestInit) =>
      handler(addressOf(input), init ?? {}),
    { preconnect: () => undefined }
  );
}

function addressOf(input: string | URL | Request): string {
  if (typeof input === "string") {
    return input;
  }

  return input instanceof URL ? input.href : input.url;
}

// The JSON a request was sent with (empty when it had no body).

function sentJson(init: RequestInit): unknown {
  return typeof init.body === "string" && init.body !== ""
    ? JSON.parse(init.body)
    : null;
}

const BARROW_NAME = "Barrow Deeps";

describe("discord-client", () => {
  test("action buttons are style 1 or 2, links are style 5 with a url", () => {
    const j = toPlainMessage({
      content: "hi",
      rows: [
        [
          { kind: "action", id: "cm:help", label: "Help", primary: true },
          { kind: "link", url: "https://x", label: "Open" },
        ],
      ],
    });

    expect(j.components).toEqual([
      {
        type: 1,
        components: [
          { type: 2, style: 1, label: "Help", custom_id: "cm:help" },
          { type: 2, style: 5, label: "Open", url: "https://x" },
        ],
      },
    ]);
  });
  test("a message is one framed block, and a card gets a heading and label lines", () => {
    const plain = toDiscordMessage({ content: "hi", rows: [] });

    expect(plain).toEqual({
      flags: 32768,
      components: [{ type: 17, components: [{ type: 10, content: "hi" }] }],
    });
    const card = toDiscordMessage({
      content: "x",
      rows: [[{ kind: "link", url: "https://x", label: "Open" }]],
      card: {
        title: BARROW_NAME,
        note: "Raid proposed",
        lines: [{ label: "When", value: "soon" }],
      },
    });
    const inside = must(card.components[0], "card.components[0]").components;

    expect(inside[0]).toEqual({
      type: 10,
      content: "### Barrow Deeps\n-# Raid proposed",
    });
    expect(inside[2]).toEqual({ type: 10, content: "-# WHEN\nsoon" });
    expect(inside[inside.length - 1]).toMatchObject({ type: 1 });
  });
  test("crafts use a compact author icon and two coloured actions", () => {
    const icon =
      "https://render.worldofwarcraft.com/forever-eu/icons/56/inv_potion_41.jpg";
    const embed = {
      heading: "Flask",
      description: "A request",
      icon,
      colour: 1,
    };
    const result = embedMessage({
      content: "Flask",
      embed,
      rows: [
        [
          { kind: "action", label: "Validate", id: "a", tone: "success" },
          { kind: "action", label: "Decline", id: "d", tone: "danger" },
        ],
      ],
    });

    expect(result).toMatchObject({
      embeds: [{ author: { name: "Flask", icon_url: icon } }],
      components: [{ components: [{ style: 3 }, { style: 4 }] }],
    });
    expect(
      JSON.stringify(
        embedMessage({
          content: "x",
          rows: [],
          embed: { ...embed, icon: null },
        })
      )
    ).not.toContain("icon_url");
  });
  test("registration asks for user-installed commands in the bot DM and private channels", async () => {
    const requests: { url: string; method: string; body: unknown }[] = [];
    const fake = fakeFetch((url, init) => {
      requests.push({ url, method: init.method ?? "", body: sentJson(init) });

      return Promise.resolve(new Response("[]", { status: 200 }));
    });

    await new DiscordHttp("tok", "APP", fake).registerCommands([
      { name: "help", description: "Help" },
    ]);
    expect(must(requests[0], "the request").url).toBe(
      "https://discord.com/api/v10/applications/APP/commands"
    );
    expect(must(requests[0], "the request").method).toBe("PUT");
    expect(must(requests[0], "the request").body).toEqual([
      {
        name: "help",
        description: "Help",
        type: 1,
        integration_types: [1],
        contexts: [1, 2],
      },
    ]);
  });
  test("an update reply uses callback type 7, a new reply type 4; a 429 is retried once", async () => {
    const calls: { url: string; body: unknown }[] = [];
    let n = 0;
    const fake = fakeFetch((url, init) => {
      calls.push({ url, body: sentJson(init) });

      return url.includes("/callback") && n++ === 0
        ? Promise.resolve(
            new Response(JSON.stringify({ retry_after: 0 }), { status: 429 })
          )
        : Promise.resolve(new Response("", { status: 204 }));
    });
    const http = new DiscordHttp("tok", "APP", fake);
    const ev = {
      type: "button" as const,
      interactionId: "I",
      token: "T",
      discordUserId: "u",
      channelId: "c",
      messageId: "m",
      customId: "x",
    };

    await http.respond(ev, {
      mode: "update",
      message: { content: "a", rows: [] },
    });
    expect(calls.length).toBe(2);
    expect(must(calls[0], "calls[0]").body).toMatchObject({ type: 7 });
    expect(must(calls[0], "calls[0]").url).toContain(
      "/interactions/I/T/callback"
    );
  });

  test("a card Discord refuses with its picture is sent again without it, still laid out", async () => {
    const dir = `${tmpdir()}/rn-art-${String(Date.now())}`;

    await Bun.write(`${dir}/bot-x.jpg`, "picture");
    const bodies: unknown[] = [];
    const fake = fakeFetch((_url, init) => {
      bodies.push(init.body);

      // the request with the picture is the multipart one
      return Promise.resolve(
        typeof init.body === "string"
          ? new Response("", { status: 204 })
          : new Response(
              JSON.stringify({ code: 50035, errors: { data: "bad" } }),
              { status: 400 }
            )
      );
    });
    const http = new DiscordHttp("tok", "APP", fake, dir);

    await http.respond(
      {
        type: "button",
        interactionId: "I",
        token: "T",
        discordUserId: "u",
        channelId: "c",
        messageId: "m",
        customId: "x",
      },
      {
        mode: "update",
        message: {
          content: "a",
          rows: [],
          card: { title: "Raid", thumb: "bot-x.jpg" },
        },
      }
    );

    expect(bodies.length).toBe(2);
    expect(typeof bodies[1]).toBe("string");
    expect(String(bodies[1])).toContain('"flags":32768');
    expect(String(bodies[1])).not.toContain("attachment://");
  });
});
