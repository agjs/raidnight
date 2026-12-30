import { describe, expect, test } from "bun:test";
import { createGuildChannels } from "../../../src/clients/discord/discord-channels";
import { TransportError } from "../../../src/clients/discord/discord-transport";
import {
  bodyOf,
  callAt,
  fakeFetch,
  headerOf,
  jsonResponse,
} from "../http-fakes";

const CONFIG = { guildId: "900", botToken: "bot-token", botUserId: "77" };
const API = "https://discord.com/api/v10";

function discordWith(handler: () => Response) {
  const fake = fakeFetch(handler);

  return { ...fake, discord: createGuildChannels(CONFIG, fake.fetch) };
}

describe("the bot's calls for a community's channel", () => {
  test("a role is made with no permissions of its own", async () => {
    const { discord, calls } = discordWith(() => jsonResponse({ id: "r1" }));

    expect(await discord.createRole("The Late Shift")).toBe("r1");
    const call = callAt(calls, 0);

    expect(call.url).toBe(`${API}/guilds/900/roles`);
    expect(call.init?.method).toBe("POST");
    expect(headerOf(call, "authorization")).toBe("Bot bot-token");
    expect(JSON.parse(bodyOf(call))).toEqual({
      name: "The Late Shift",
      permissions: "0",
      mentionable: false,
    });
  });

  test("the channel is closed to everyone, open to the role and to the bot", async () => {
    const { discord, calls } = discordWith(() => jsonResponse({ id: "c1" }));

    expect(await discord.createChannel("the-late-shift", "r1")).toBe("c1");
    const call = callAt(calls, 0);

    expect(call.url).toBe(`${API}/guilds/900/channels`);
    expect(JSON.parse(bodyOf(call))).toEqual({
      name: "the-late-shift",
      type: 0,
      permission_overwrites: [
        { id: "900", type: 0, deny: "1024" },
        { id: "r1", type: 0, allow: "1024" },
        { id: "77", type: 1, allow: "3072" },
      ],
    });
  });

  test("the role goes on a member, and a player who is not in the server is not a failure", async () => {
    const here = discordWith(() => new Response(null, { status: 204 }));

    expect(await here.discord.addRole("42", "r1")).toBe(true);
    expect(callAt(here.calls, 0).url).toBe(
      `${API}/guilds/900/members/42/roles/r1`
    );
    expect(callAt(here.calls, 0).init?.method).toBe("PUT");

    const away = discordWith(() => jsonResponse({ code: 10007 }, 404));

    expect(await away.discord.addRole("42", "r1")).toBe(false);
  });

  test("taking the role from someone who left the server is not a failure", async () => {
    const { discord, calls } = discordWith(() =>
      jsonResponse({ code: 10007 }, 404)
    );

    await discord.removeRole("42", "r1");
    expect(callAt(calls, 0).init?.method).toBe("DELETE");
  });

  test("a line in the channel pings only the member it names", async () => {
    const { discord, calls } = discordWith(() => jsonResponse({ id: "m1" }));

    await discord.say("c1", "Welcome, <@42>.", "42");
    expect(callAt(calls, 0).url).toBe(`${API}/channels/c1/messages`);
    expect(JSON.parse(bodyOf(callAt(calls, 0)))).toEqual({
      content: "Welcome, <@42>.",
      allowed_mentions: { users: ["42"] },
    });

    await discord.say("c1", "A raid.");
    expect(JSON.parse(bodyOf(callAt(calls, 1)))).toEqual({
      content: "A raid.",
      allowed_mentions: { users: [] },
    });
  });

  test("a rate limit is waited out as long as Discord says, and the call is sent again", async () => {
    const waits: number[] = [];
    const fake = fakeFetch((_url, _init, callNumber) =>
      callNumber === 1
        ? jsonResponse({ retry_after: 2.5 }, 429)
        : new Response(null, { status: 204 })
    );
    const discord = createGuildChannels(CONFIG, fake.fetch, (ms) => {
      waits.push(ms);

      return Promise.resolve();
    });

    expect(await discord.addRole("42", "r1")).toBe(true);
    expect(fake.calls.length).toBe(2);
    expect(waits).toEqual([2500]);
  });

  test("a refusal is thrown with Discord's status and code", async () => {
    const { discord } = discordWith(() => jsonResponse({ code: 50013 }, 403));
    const error = await discord.createRole("X").catch((err: unknown) => err);

    expect(error).toBeInstanceOf(TransportError);
    expect(error instanceof TransportError ? error.status : 0).toBe(403);
    expect(error instanceof TransportError ? error.code : 0).toBe(50013);
    expect(
      await discord.addRole("42", "r1").catch((err: unknown) => err)
    ).toBeInstanceOf(TransportError);
  });
});
