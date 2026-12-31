import { describe, expect, test } from "bun:test";
import { addGuildMember } from "../../../src/clients/discord/discord-guild";
import {
  bodyOf,
  callAt,
  fakeFetch,
  headerOf,
  jsonResponse,
} from "../http-fakes";

const input = {
  guildId: "900",
  discordUserId: "42",
  botToken: "bot-token",
  accessToken: "player-token",
};

describe("adding a player to a Discord server", () => {
  test("PUT to the member's address, the bot in the header and the player's own token in the body", async () => {
    const discord = fakeFetch(() => jsonResponse({ user: { id: "42" } }, 201));
    const answer = await addGuildMember(input, discord.fetch);
    const call = callAt(discord.calls, 0);

    expect(answer).toEqual({ status: 201, code: null });
    expect(call.url).toBe("https://discord.com/api/v10/guilds/900/members/42");
    expect(call.init?.method).toBe("PUT");
    expect(headerOf(call, "authorization")).toBe("Bot bot-token");
    expect(headerOf(call, "content-type")).toBe("application/json");
    expect(JSON.parse(bodyOf(call))).toEqual({ access_token: "player-token" });
  });

  test("already a member is 204 with no body", async () => {
    const discord = fakeFetch(() => new Response(null, { status: 204 }));

    expect(await addGuildMember(input, discord.fetch)).toEqual({
      status: 204,
      code: null,
    });
  });

  test("a refusal gives the status and Discord's own code, and never throws", async () => {
    const full = fakeFetch(() =>
      jsonResponse(
        { message: "Maximum number of guilds reached (100)", code: 30_001 },
        400
      )
    );
    const broken = fakeFetch(() => new Response("<html>", { status: 502 }));

    expect(await addGuildMember(input, full.fetch)).toEqual({
      status: 400,
      code: 30_001,
    });
    expect(await addGuildMember(input, broken.fetch)).toEqual({
      status: 502,
      code: null,
    });
  });

  test("no answer at all is status 0", async () => {
    const down = fakeFetch(() => Promise.reject(new Error("connection reset")));

    expect(await addGuildMember(input, down.fetch)).toEqual({
      status: 0,
      code: null,
    });
  });
});
