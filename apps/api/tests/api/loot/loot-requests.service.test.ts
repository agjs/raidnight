import { beforeAll, describe, expect, test } from "bun:test";
import { applyChange } from "../../../src/api/lineup";
import { decideBossRequest, requestBoss } from "../../../src/api/loot";
import { type ICharacterRow } from "../../../src/api/raids";
import { groupOf } from "../../../src/lib/roles/roles";
import { loadBarrow, slotsOn, type IBarrow } from "../../helpers/barrow";
import {
  db,
  devSeed,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

/*
 * Boss requests on a line-up a leader has edited. Any leader's move on a boss pins every playing player there,
 * so a request must read and write the line-up the raid page shows, not the planner's rows alone.
 */
let barrow: IBarrow;
let first = 0;
let second = 0;

const characterOf = (id: string): ICharacterRow =>
  must(
    barrow.characters.find((character) => character.id === id),
    "a character of the raid"
  );

const decider = () => ({
  id: barrow.leader.id,
  displayName: barrow.leader.name,
});

// Who sits the boss out and who plays it, as the raid page shows it.
async function seatsOn(bossId: number) {
  const slots = [...(await slotsOn(barrow.raid.id, bossId))];

  return {
    out: slots.filter(([, slot]) => slot === "out").map(([id]) => id),
    playing: slots.filter(([, slot]) => slot !== "out").map(([id]) => id),
  };
}

async function messageOf(action: Promise<unknown>): Promise<string> {
  try {
    await action;
  } catch (error: unknown) {
    return error instanceof Error ? error.message : "";
  }

  return "";
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  barrow = await loadBarrow();
  first = must(barrow.bossIds[0], "the first boss");
  second = must(barrow.bossIds[1], "the second boss");
});

describe("approving a boss request on a boss a leader has edited", () => {
  test("the requester plays and the replaced player sits out, in the line-up the page shows", async () => {
    const before = await seatsOn(first);
    const requester = characterOf(must(before.out[0], "a player sitting out"));
    const replaced = must(
      before.playing
        .map(characterOf)
        .find(
          (character) =>
            groupOf(character.mainRole) === groupOf(requester.mainRole)
        ),
      "a playing player of the requester's group"
    );
    const other = must(
      before.playing.find((id) => id !== replaced.id),
      "another playing player"
    );

    // a leader's move and its opposite: the line-up is as it was, and every playing player is now pinned
    await applyChange(
      barrow.raid,
      barrow.leader,
      1,
      other,
      { kind: "sit" },
      false
    );
    await applyChange(
      barrow.raid,
      barrow.leader,
      1,
      other,
      { kind: "bring", role: characterOf(other).mainRole },
      false
    );

    const [request] = await db()
      .insert(schema.bossRequests)
      .values({
        raidId: barrow.raid.id,
        bossId: first,
        characterId: requester.id,
        replacesCharacterId: replaced.id,
      })
      .returning({ id: schema.bossRequests.id });

    expect(
      await decideBossRequest(must(request, "the request").id, true, decider())
    ).toEqual({ status: "approved" });

    const after = await slotsOn(barrow.raid.id, first);

    expect(after.get(requester.id)).toBe(requester.mainRole);
    expect(after.get(replaced.id)).toBe("out");
  });
});

describe("asking for a boss on a boss a leader has edited", () => {
  test("a player a leader sat out may ask; a player a leader brought in is told they are in", async () => {
    const before = await seatsOn(second);
    const sat = characterOf(must(before.playing[0], "a playing player"));
    const brought = characterOf(must(before.out[0], "a player sitting out"));

    await applyChange(
      barrow.raid,
      barrow.leader,
      2,
      sat.id,
      { kind: "sit" },
      false
    );
    await applyChange(
      barrow.raid,
      barrow.leader,
      2,
      brought.id,
      { kind: "bring", role: brought.mainRole },
      false
    );

    const asked = await requestBoss(sat, barrow.raid, 2);

    expect(asked.id).toBeString();
    expect(await messageOf(requestBoss(brought, barrow.raid, 2))).toBe(
      "you are already in for that boss, or not on the roster"
    );
  });
});
