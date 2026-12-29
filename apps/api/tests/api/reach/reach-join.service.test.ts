import { beforeAll, describe, expect, test } from "bun:test";
import { type JoinFailure } from "../../../src/lib/reach/reach.types";
import { joinHomeServer } from "../../../src/api/reach";
import { bodyOf, callAt, fakeFetch, headerOf } from "../../clients/http-fakes";
import { seedCommunityFixtures } from "../communities/communities.test-helpers";
import {
  ACCESS_TOKEN,
  added,
  alreadyMember,
  HOME,
  isFailed,
  message,
  newPlayer,
  newRaid,
  NOW,
  playerRow,
  refusedWith,
} from "./reach.test-helpers";

beforeAll(async () => {
  await seedCommunityFixtures();
});

async function join(
  addMember: () => Response | Promise<Response>,
  home = HOME
) {
  const player = await newPlayer();
  const discord = fakeFetch(addMember);
  const outcome = await joinHomeServer(
    {
      userId: player.id,
      discordId: player.discordId,
      accessToken: ACCESS_TOKEN,
    },
    { home, fetchFn: discord.fetch, now: () => NOW }
  );

  return { player, discord, outcome, row: await playerRow(player.id) };
}

describe("adding a signed-in player to the home server", () => {
  test("added: Discord is asked once with the bot's token and the player's own, and the time is kept", async () => {
    const { player, discord, outcome, row } = await join(added);
    const call = callAt(discord.calls, 0);

    expect(outcome).toEqual({ joined: true });
    expect(discord.calls.length).toBe(1);
    expect(call.url).toBe(
      `https://discord.com/api/v10/guilds/900/members/${encodeURIComponent(player.discordId)}`
    );
    expect(call.init?.method).toBe("PUT");
    expect(headerOf(call, "authorization")).toBe("Bot bot-token");
    expect(JSON.parse(bodyOf(call))).toEqual({ access_token: ACCESS_TOKEN });
    expect(row.homeServerJoinedAt?.getTime()).toBe(NOW);
    expect(row.homeServerError).toBeNull();
    // the player's token is used for the call and kept nowhere
    expect(JSON.stringify(row)).not.toContain(ACCESS_TOKEN);
  });

  test("already a member counts the same", async () => {
    const { outcome, row } = await join(alreadyMember);

    expect(outcome).toEqual({ joined: true });
    expect(row.homeServerJoinedAt?.getTime()).toBe(NOW);
  });

  test("each failure keeps its reason and leaves the player not added", async () => {
    const cases: [() => Response | Promise<Response>, JoinFailure][] = [
      [refusedWith(400, 30_001), "server-limit"],
      [refusedWith(403, 40_007), "banned"],
      [refusedWith(403, 50_013), "bot-permission"],
      [refusedWith(404, 10_004), "bot-permission"],
      [refusedWith(403, 50_025), "grant-refused"],
      [refusedWith(503, 0), "discord-down"],
      [() => Promise.reject(new Error("connection reset")), "discord-down"],
    ];

    for (const [addMember, reason] of cases) {
      const { outcome, row } = await join(addMember);

      expect(outcome).toEqual({ joined: false, reason });
      expect(row.homeServerJoinedAt).toBeNull();
      expect(row.homeServerError).toBe(reason);
    }
  });

  test("without a bot token Discord is not asked, and the reason says the bot cannot add anyone", async () => {
    const { discord, outcome, row } = await join(added, {
      guildId: "900",
      botToken: "",
    });

    expect(discord.calls.length).toBe(0);
    expect(outcome).toEqual({ joined: false, reason: "bot-permission" });
    expect(row.homeServerError).toBe("bot-permission");
  });

  test("a player who cannot be stored still gets an answer, never an error", async () => {
    const discord = fakeFetch(added);
    const outcome = await joinHomeServer(
      { userId: "not-a-user-id", discordId: "1", accessToken: ACCESS_TOKEN },
      { home: HOME, fetchFn: discord.fetch, now: () => NOW }
    );

    expect(outcome).toEqual({ joined: false, reason: "discord-down" });
  });

  test("being added puts the raid news the bot could not deliver back in the queue", async () => {
    const player = await newPlayer();
    const raidId = await newRaid("confirmed", 3);
    const refused = await message({
      userId: player.id,
      raidId,
      at: 1,
      end: "refused",
    });
    const discord = fakeFetch(added);
    const input = {
      userId: player.id,
      discordId: player.discordId,
      accessToken: ACCESS_TOKEN,
    };
    const deps = { home: HOME, fetchFn: discord.fetch, now: () => NOW };

    await joinHomeServer(input, deps);
    expect(await isFailed(refused)).toBe(false);

    // a failed try puts nothing back
    const other = await newPlayer();
    const stillRefused = await message({
      userId: other.id,
      raidId,
      at: 1,
      end: "refused",
    });

    await joinHomeServer(
      { ...input, userId: other.id, discordId: other.discordId },
      { ...deps, fetchFn: fakeFetch(refusedWith(400, 30_001)).fetch }
    );
    expect(await isFailed(stillRefused)).toBe(true);
  });
});
