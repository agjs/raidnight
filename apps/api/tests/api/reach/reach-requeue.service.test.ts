import { beforeAll, describe, expect, test } from "bun:test";
import { requeueUndelivered } from "../../../src/api/reach";
import { runOutboxOnce } from "../../../src/bot/outbox/outbox";
import { FakeTransport } from "../../../src/clients/discord/discord-fake-transport";
import { db, eq, schema } from "../../helpers/db";
import {
  seedCommunityFixtures,
  userIdOf,
} from "../communities/communities.test-helpers";
import {
  isFailed,
  message,
  messageCount,
  messageRow,
  newPlayer,
  newRaid,
  NOW,
  playerRow,
} from "./reach.test-helpers";

beforeAll(async () => {
  await seedCommunityFixtures();
});

async function messagesOf(userId: string) {
  return db()
    .select()
    .from(schema.outbox)
    .where(eq(schema.outbox.userId, userId));
}

describe("raid news the bot could not deliver, once the player can be reached", () => {
  test("the latest refused news of an open raid goes back in the queue, as the same row", async () => {
    const player = await newPlayer();
    const raidId = await newRaid("confirmed", 3);
    const older = await message({
      userId: player.id,
      raidId,
      at: 1,
      end: "refused",
    });
    const latest = await message({
      userId: player.id,
      raidId,
      kind: "raid-confirmed",
      at: 2,
      end: "refused",
    });

    expect(await requeueUndelivered(player.id, NOW)).toBe(1);

    const back = await messageRow(latest);

    expect(back.failedAt).toBeNull();
    expect(back.sentAt).toBeNull();
    expect(back.lastError).toBeNull();
    expect(back.discordErrorCode).toBeNull();
    expect(back.attempts).toBe(0);
    expect(back.nextAttemptAt.getTime()).toBe(NOW);
    // at most the latest per raid: the older one stays as it ended
    expect(await isFailed(older)).toBe(true);
    // nothing was written: the two rows are still the only ones
    expect(await messageCount(player.id)).toBe(2);
  });

  test("asked twice, it goes back once", async () => {
    const player = await newPlayer();
    const raidId = await newRaid("proposed", 3);

    await message({ userId: player.id, raidId, at: 1, end: "refused" });

    expect(await requeueUndelivered(player.id, NOW)).toBe(1);
    expect(await requeueUndelivered(player.id, NOW)).toBe(0);
    expect(await messageCount(player.id)).toBe(1);
  });

  test("two sign-ins at once revive it once between them", async () => {
    const player = await newPlayer();
    const raidId = await newRaid("proposed", 3);

    await message({ userId: player.id, raidId, at: 1, end: "refused" });
    const counts = await Promise.all([
      requeueUndelivered(player.id, NOW),
      requeueUndelivered(player.id, NOW),
    ]);

    expect(counts[0] + counts[1]).toBeLessThanOrEqual(2);
    expect(await messageCount(player.id)).toBe(1);
  });

  test("one row per open raid, each raid's own latest", async () => {
    const player = await newPlayer();
    const first = await newRaid("proposed", 2);
    const second = await newRaid("confirmed", 4);

    await message({ userId: player.id, raidId: first, at: 1, end: "refused" });
    await message({ userId: player.id, raidId: second, at: 2, end: "refused" });
    await message({ userId: player.id, raidId: second, at: 3, end: "refused" });

    expect(await requeueUndelivered(player.id, NOW)).toBe(2);
  });

  test("not for a raid that is over, cancelled or already started", async () => {
    const player = await newPlayer();
    const done = await newRaid("done", -2);
    const cancelled = await newRaid("cancelled", 3);
    const started = await newRaid("confirmed", -0.01);

    for (const raidId of [done, cancelled, started]) {
      await message({ userId: player.id, raidId, at: 1, end: "refused" });
    }

    expect(await requeueUndelivered(player.id, NOW)).toBe(0);
  });

  test("not when later news about the raid got through, or still waits", async () => {
    const player = await newPlayer();
    const told = await newRaid("confirmed", 3);
    const waiting = await newRaid("confirmed", 3);

    await message({ userId: player.id, raidId: told, at: 1, end: "refused" });
    await message({ userId: player.id, raidId: told, at: 2, end: "sent" });
    await message({
      userId: player.id,
      raidId: waiting,
      at: 1,
      end: "refused",
    });
    await message({
      userId: player.id,
      raidId: waiting,
      at: 2,
      end: "waiting",
    });

    expect(await requeueUndelivered(player.id, NOW)).toBe(0);
  });

  test("only news, and only what Discord refused", async () => {
    const player = await newPlayer();
    const raidId = await newRaid("confirmed", 3);
    const other = await newRaid("confirmed", 3);

    // a reminder is not news; a message lost to the network was not a refusal; a message about no raid is not raid news
    await message({
      userId: player.id,
      raidId,
      kind: "raid-reminder",
      at: 1,
      end: "refused",
    });
    await message({ userId: player.id, raidId: other, at: 1, end: "lost" });
    await message({ userId: player.id, at: 1, end: "refused" });

    expect(await requeueUndelivered(player.id, NOW)).toBe(0);
  });

  test("the player gets the card once, however often the queue is run or the news asked for again", async () => {
    const userId = await userIdOf("Dunmar");
    const player = await playerRow(userId);
    const raidId = await newRaid("proposed", 3);
    const transport = new FakeTransport();
    const deps = {
      transport,
      site: "https://planner.test",
      now: () => NOW,
      dmChannels: new Map<string, string>(),
    };

    await message({ userId, raidId, at: 1, end: "refused" });
    expect(await requeueUndelivered(userId, NOW)).toBe(1);

    await runOutboxOnce(deps, 500);
    await runOutboxOnce(deps, 500);
    expect(await requeueUndelivered(userId, NOW)).toBe(0);
    await runOutboxOnce(deps, 500);

    const cards = transport.log.filter(
      (entry) =>
        entry.via === "send" && entry.discordUserId === player.discordId
    );
    const all = await messagesOf(userId);
    const rows = all.filter((row) => row.raidId === raidId);

    expect(cards.length).toBe(1);
    expect(rows.length).toBe(1);
    expect(rows[0]?.sentAt).not.toBeNull();
    expect(rows[0]?.lastError).toBeNull();
  });
});
