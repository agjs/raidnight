import { beforeAll, describe, expect, test } from "bun:test";
import { applyChange } from "../../../src/api/lineup";
import { startReplacement } from "../../../src/api/loot";
import { isDropRecord } from "../../../src/api/loot/loot-drop.utils";
import { type ICharacterRow } from "../../../src/api/raids";
import { rolesOf } from "../../../src/lib/classes/classes";
import { roleInGroup } from "../../../src/lib/replacement/replacement";
import { groupOf } from "../../../src/lib/roles/roles";
import { type Role } from "../../../src/lib/roles/roles.types";
import { loadBarrow, slotsOn, type IBarrow } from "../../helpers/barrow";
import {
  and,
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

/*
 * A player a leader moved to another role drops out of the settled Barrow Deeps raid. The place that opens is
 * the one they held in the line-up, and each candidate is offered it in the role they play there themself.
 */
let barrow: IBarrow;

// A role of another group that the character's class can play: where a leader may move them.
function otherGroupRole(character: ICharacterRow): Role | undefined {
  return rolesOf(character.cls).find(
    (role) => groupOf(role) !== groupOf(character.mainRole)
  );
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  barrow = await loadBarrow();
});

describe("a player a leader moved to another role drops out", () => {
  test("the place opens for the role they held, and nobody is offered a role they do not play", async () => {
    const slots = await slotsOn(
      barrow.raid.id,
      must(barrow.bossIds[0], "the first boss")
    );
    const leaver = must(
      barrow.characters.find(
        (character) =>
          slots.get(character.id) === character.mainRole &&
          otherGroupRole(character) !== undefined
      ),
      "a playing player whose class plays a role of another group"
    );
    const held = must(otherGroupRole(leaver), "the role they are moved to");

    await applyChange(
      barrow.raid,
      barrow.leader,
      1,
      leaver.id,
      { kind: "move", role: held },
      true
    );

    const started = await startReplacement(barrow.raid, leaver);

    expect(must(started, "the replacement").offered).toBeGreaterThan(0);

    const [drop] = await db()
      .select()
      .from(schema.decisions)
      .where(
        and(
          eq(schema.decisions.raidId, barrow.raid.id),
          eq(schema.decisions.subjectCharacterId, leaver.id),
          eq(schema.decisions.kind, "drop")
        )
      );
    const record = must(drop, "the record of the open place").record;

    expect(isDropRecord(record) ? record.role : null).toBe(held);
    expect(held).not.toBe(leaver.mainRole);

    const offers = await db()
      .select()
      .from(schema.spotOffers)
      .where(
        and(
          eq(schema.spotOffers.raidId, barrow.raid.id),
          eq(schema.spotOffers.kind, "replacement"),
          eq(schema.spotOffers.status, "open")
        )
      );

    expect(offers.length).toBeGreaterThan(0);

    for (const offer of offers) {
      const candidate = must(
        barrow.characters.find(
          (character) => character.id === offer.characterId
        ),
        "the offered player"
      );

      expect(offer.role).toBe(
        must(roleInGroup(candidate, groupOf(held)), "their role in the group")
      );
    }
  });
});
