import { beforeAll, expect, test } from "bun:test";
import { movePlayer, splitRaid } from "../../../src/api/teams";
import { runOutboxOnce } from "../../../src/bot/outbox/outbox";
import { FakeTransport } from "../../../src/clients/discord/discord-fake-transport";
import { ROLE } from "../../../src/lib/membership/membership-roles.constants";
import { loadBarrow, type IBarrow } from "../../helpers/barrow";
import {
  db,
  devSeed,
  eq,
  isNull,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

const DAY = 86_400_000;

let night: IBarrow;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  night = await loadBarrow();
});

// what a player reads on Discord after a leader split the raid and moved them, through the real outbox
test("a player is told once, which team they ended up in", async () => {
  const [vexa] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, night.leader.id));
  const user = must(vexa, "Vexa");
  const actor = {
    id: user.id,
    discordId: user.discordId,
    displayName: user.displayName,
    timeZone: "UTC",
    platformOwner: false,
    communityId: night.raid.communityId,
    communitySlug: "sample",
    role: ROLE.leader,
    defaultPresetSlug: null,
  };
  const quill = must(
    night.characters.find((character) => character.firstName === "Quill"),
    "Quill"
  );

  await db().delete(schema.outbox);
  await db()
    .insert(schema.raidAnswers)
    .values({
      raidId: night.raid.id,
      userId: quill.userId,
      characterId: quill.id,
      answer: "in",
    })
    .onConflictDoUpdate({
      target: [schema.raidAnswers.raidId, schema.raidAnswers.userId],
      set: { answer: "in" },
    });
  await splitRaid(actor, night.raid.id, { mode: "hand" });
  await movePlayer(night.raid, actor, { characterId: quill.id, to: "A" });
  await movePlayer(night.raid, actor, { characterId: quill.id, to: "B" });
  await db()
    .update(schema.outbox)
    .set({ nextAttemptAt: new Date(0) })
    .where(isNull(schema.outbox.sentAt));
  const transport = new FakeTransport();
  const noon = new Date(night.raid.startsAt.getTime() - DAY);

  noon.setUTCHours(12);
  await runOutboxOnce(
    {
      transport,
      site: "https://planner.test",
      now: () => noon.getTime(),
      dmChannels: new Map(),
    },
    500
  );
  const told = transport.log
    .map((entry) => JSON.stringify(entry))
    .filter((entry) => entry.includes("Vexa put you in"));

  expect(told).toHaveLength(1);
  expect(told[0]).toContain("Team B");
});
