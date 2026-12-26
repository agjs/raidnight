import { partyGroups } from "../../../lib/groups/groups";
import { requireKey } from "../../../lib/collections/require";
import { type Role } from "../../../lib/roles/roles.types";
import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { LETTER } from "./dev-seed.sample-data";

export type IPlanRow = typeof schema.planEntries.$inferInsert;

const PLAN_CHUNK_SIZE = 500;

export interface IPlannedPerson {
  name: string;
  plan: string;
  pin: number;
}

interface IBossSlot {
  id: number;
  position: number;
}

/** Writes plan rows in chunks, so one statement never carries too many rows. */
export async function insertPlanRows(
  tx: ITransaction,
  rows: IPlanRow[]
): Promise<void> {
  for (let start = 0; start < rows.length; start += PLAN_CHUNK_SIZE) {
    await tx
      .insert(schema.planEntries)
      .values(rows.slice(start, start + PLAN_CHUNK_SIZE));
  }
}

/** The letter a plan gives a player on a boss: "-" or nothing means they sit out. */
function isPlaying(letter: string): boolean {
  return letter !== "" && letter !== "-";
}

function roleOfLetter(letter: string): Role {
  return requireKey(LETTER, letter, `role letter ${letter}`);
}

/** Which party each playing character lands in on one boss, as the grouping rules give it. */
function partyNumbersFor(
  playing: { id: string; role: Role }[]
): Map<string, number> {
  const parties = new Map<string, number>();

  for (const party of partyGroups(playing)) {
    for (const id of party.members) {
      parties.set(id, party.number);
    }
  }

  return parties;
}

function planRowsForBoss(
  raidId: string,
  boss: IBossSlot,
  bossIndex: number,
  people: IPlannedPerson[],
  idOf: (name: string) => string
): IPlanRow[] {
  const playing = people
    .filter((person) => isPlaying(person.plan.charAt(bossIndex)))
    .map((person) => ({
      id: idOf(person.name),
      role: roleOfLetter(person.plan.charAt(bossIndex)),
    }));
  const parties = partyNumbersFor(playing);

  return people.map((person) => {
    const plannedLetter = person.plan.charAt(bossIndex);
    // past the end of the plan the player sits out, as a dash does
    const letter = plannedLetter === "" ? "-" : plannedLetter;
    const characterId = idOf(person.name);
    const sitsOut = letter === "-";

    return {
      raidId,
      bossId: boss.id,
      characterId,
      role: sitsOut ? "out" : roleOfLetter(letter),
      partyNumber: sitsOut ? null : (parties.get(characterId) ?? null),
      protected: person.pin === bossIndex + 1,
    };
  });
}

/** The plan rows of a raid: every boss, every person, boss by boss. */
export function buildPlanRows(
  raidId: string,
  bosses: IBossSlot[],
  people: IPlannedPerson[],
  idOf: (name: string) => string
): IPlanRow[] {
  return bosses.flatMap((boss, bossIndex) =>
    planRowsForBoss(raidId, boss, bossIndex, people, idOf)
  );
}
