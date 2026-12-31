import { and, asc, eq } from "drizzle-orm";
import {
  characterRows,
  raidById,
  type ICharacterRow,
  type RaidRow,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { eachReserve, reservesLocked } from "../../lib/reserves/reserves";
import { nowMs } from "../../lib/time/now";
import { type Member } from "../../middleware/viewer.types";

// The characters the leaders have moved to the bench for a raid.
async function benchedCharacterIds(raidId: string): Promise<Set<string>> {
  const benched = await db()
    .select({ characterId: schema.raidRoster.characterId })
    .from(schema.raidRoster)
    .where(
      and(
        eq(schema.raidRoster.raidId, raidId),
        eq(schema.raidRoster.benched, true)
      )
    );

  return new Set(benched.map((row) => row.characterId));
}

// The position of each boss in its raid, keyed by boss id.
async function bossPositionsOf(raidKey: string): Promise<Map<number, number>> {
  const bosses = await db()
    .select({ id: schema.bosses.id, position: schema.bosses.position })
    .from(schema.bosses)
    .where(eq(schema.bosses.raidKey, raidKey));

  return new Map(bosses.map((boss) => [boss.id, boss.position]));
}

function characterOf(characters: ICharacterRow[], userId: string) {
  return characters.find((character) => character.userId === userId);
}

// The boss requests a raid has, in boss order, with who asked and whether they sit on the bench.
export async function raidRequestsOf(viewer: Member, raidId: string) {
  const raid = await raidById(raidId, viewer);
  const characters = await characterRows(viewer.communityId);
  const firstNames = new Map(
    characters.map((character) => [character.id, character.firstName])
  );
  const mineId = characterOf(characters, viewer.id)?.id;
  const positions = await bossPositionsOf(raid.raidKey);
  const benched = await benchedCharacterIds(raid.id);
  const requests = await db()
    .select()
    .from(schema.bossRequests)
    .where(eq(schema.bossRequests.raidId, raid.id))
    .orderBy(asc(schema.bossRequests.id));

  return requests.map((request) => ({
    id: request.id,
    fromName: firstNames.get(request.characterId) ?? "",
    mine: request.characterId === mineId,
    onBench: benched.has(request.characterId),
    bossPosition: positions.get(request.bossId) ?? 0,
    replacesName:
      request.replacesCharacterId === null
        ? null
        : (firstNames.get(request.replacesCharacterId) ?? null),
    status: request.status,
  }));
}

function leaderLockOf(reservesLock: RaidRow["reservesLock"]): boolean | null {
  if (reservesLock === "locked") {
    return true;
  }

  if (reservesLock === "open") {
    return false;
  }

  return null;
}

// The soft reserves the caller has picked on a raid. Empty when they have no character in the community.
async function picksOf(
  raidId: string,
  characterId: string | undefined
): Promise<number[]> {
  if (characterId === undefined) {
    return [];
  }

  const rows = await db()
    .select({
      itemId: schema.softReserves.itemId,
      times: schema.softReserves.times,
    })
    .from(schema.softReserves)
    .where(
      and(
        eq(schema.softReserves.raidId, raidId),
        eq(schema.softReserves.characterId, characterId)
      )
    );

  return eachReserve(rows).map((row) => row.itemId);
}

// How many distinct players have picked anything on a raid.
async function playersWithPicksOf(raidId: string): Promise<number> {
  const rows = await db()
    .select({ characterId: schema.softReserves.characterId })
    .from(schema.softReserves)
    .where(eq(schema.softReserves.raidId, raidId));

  return new Set(rows.map((row) => row.characterId)).size;
}

// The caller's soft reserves on a raid, and whether reserves are locked.
export async function raidReservesOf(viewer: Member, raidId: string) {
  const raid = await raidById(raidId, viewer);
  const now = nowMs();
  const mineId = characterOf(
    await characterRows(viewer.communityId),
    viewer.id
  )?.id;

  return {
    picks: await picksOf(raid.id, mineId),
    limit: raid.reserveLimit,
    perItem: raid.reservePerItem,
    started: raid.startsAt.getTime() <= now,
    leaderLock: leaderLockOf(raid.reservesLock),
    locked: reservesLocked({
      override: raid.reservesLock,
      startsAt: raid.startsAt.getTime(),
      now,
    }),
    playersWithPicks: await playersWithPicksOf(raid.id),
  };
}
