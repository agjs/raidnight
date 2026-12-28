import { beforeAll, describe, expect, test } from "bun:test";
import {
  myReach,
  reachOfUsers,
  recordJoined,
  recordJoinFailure,
  recordReconnectTried,
  unreachableAmong,
} from "../../../src/api/reach";
import { nowMs } from "../../../src/lib/time/now";
import { seedCommunityFixtures } from "../communities/communities.test-helpers";
import {
  DAY,
  homeServerOf,
  message,
  newPlayer,
  NOW,
} from "./reach.test-helpers";

const ON = { homeServer: true, canSignIn: true };
const OFF = { homeServer: false, canSignIn: true };

beforeAll(async () => {
  await seedCommunityFixtures();
});

async function stateOf(userId: string, homeServer: boolean) {
  const reach = await reachOfUsers([userId], homeServer);

  return reach.get(userId);
}

async function reconnectFor(member: { id: string }, settings: typeof ON) {
  const reach = await myReach(member, settings);

  return reach.reconnect;
}

describe("the reach of a player, from what is stored", () => {
  test("without a home server a new player is reachable; with one they are not until added", async () => {
    const player = await newPlayer();

    expect(await stateOf(player.id, false)).toBe("ok");
    expect(await stateOf(player.id, true)).toBe("not-joined");

    await recordJoined(player.id, NOW);
    expect(await stateOf(player.id, true)).toBe("ok");
    expect(await homeServerOf(player.id)).toEqual({
      joinedMs: NOW,
      error: null,
    });
  });

  test("a failed try keeps its reason, and being added clears it", async () => {
    const player = await newPlayer();

    await recordJoinFailure(player.id, "server-limit");
    expect(await stateOf(player.id, true)).toBe("server-limit");
    expect(await homeServerOf(player.id)).toEqual({
      joinedMs: null,
      error: "server-limit",
    });

    await recordJoined(player.id, NOW);
    expect(await homeServerOf(player.id)).toEqual({
      joinedMs: NOW,
      error: null,
    });
  });

  test("the latest delivery decides: refused last is unreachable, sent after it is reachable again", async () => {
    const player = await newPlayer({
      homeServerJoinedAt: new Date(NOW - 9 * DAY),
    });

    await message({ userId: player.id, at: 1, end: "sent" });
    await message({ userId: player.id, at: 2, end: "refused" });
    expect(await stateOf(player.id, true)).toBe("refused");
    expect(await stateOf(player.id, false)).toBe("refused");

    // a message that was skipped was never tried: it does not hide the refusal
    await message({ userId: player.id, at: 3, end: "skipped" });
    await message({ userId: player.id, at: 4, end: "waiting" });
    expect(await stateOf(player.id, true)).toBe("refused");

    await message({ userId: player.id, at: 5, end: "sent" });
    expect(await stateOf(player.id, true)).toBe("ok");
  });

  test("a failure stored before codes were kept is read from its text", async () => {
    const player = await newPlayer();

    await message({ userId: player.id, at: 1, end: "refused", code: null });
    expect(await stateOf(player.id, false)).toBe("refused");
  });

  test("a message lost to the network is not a player who cannot be reached", async () => {
    const player = await newPlayer();

    await message({ userId: player.id, at: 1, end: "lost" });
    expect(await stateOf(player.id, false)).toBe("ok");
  });

  test("of several players, the unreachable ones", async () => {
    const reachable = await newPlayer();
    const off = await newPlayer({ messagesOff: true });
    const refused = await newPlayer();

    await message({ userId: refused.id, at: 1, end: "refused" });

    expect(await unreachableAmong([reachable.id, off.id, refused.id])).toEqual(
      new Set([off.id, refused.id])
    );
    expect(await unreachableAmong([])).toEqual(new Set());
  });
});

describe("a member who signed in before there was a home server", () => {
  test("is sent to Discord once by the site, then only offered it for some days", async () => {
    const member = await newPlayer();

    expect(await myReach(member, ON)).toEqual({
      state: "not-joined",
      homeServer: true,
      reconnect: "auto",
    });

    // the site sends them: whatever happens at Discord, it does not send them again
    await recordReconnectTried(member.id, nowMs());
    expect(await reconnectFor(member, ON)).toBe("offer");

    await recordReconnectTried(member.id, nowMs() - 8 * DAY);
    expect(await reconnectFor(member, ON)).toBe("auto");
  });

  test("who says no is never sent again, and is told", async () => {
    const member = await newPlayer();

    await recordJoinFailure(member.id, "declined");
    expect(await myReach(member, ON)).toEqual({
      state: "declined",
      homeServer: true,
      reconnect: "offer",
    });
  });

  test("is left alone once added, and on a server without a home server", async () => {
    const member = await newPlayer();

    expect(await myReach(member, OFF)).toEqual({
      state: "ok",
      homeServer: false,
      reconnect: "none",
    });

    await recordJoined(member.id, NOW);
    expect(await reconnectFor(member, ON)).toBe("none");
  });

  test("is not sent anywhere when Discord sign-in is not set up, as on a development server", async () => {
    const member = await newPlayer();

    expect(
      await myReach(member, { homeServer: true, canSignIn: false })
    ).toEqual({ state: "not-joined", homeServer: true, reconnect: "none" });
  });
});
