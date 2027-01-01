import { asc, eq, inArray } from "drizzle-orm";
import { holdsOf } from "../holds";
import { salesOf } from "../sales";
import { type IBoardPerson, type IReserveBoard } from "./raids-board.types";
import { type RaidRow } from "./raids-detail.types";
import { raidItems } from "./raids-loot.service";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { eachReserve, reservesLocked } from "../../lib/reserves/reserves";
import { nowMs } from "../../lib/time/now";

// Every soft reserve of a raid, in the order the picks were made.
async function picksInOrder(raidId: string) {
  const rows = await db()
    .select({
      characterId: schema.softReserves.characterId,
      itemId: schema.softReserves.itemId,
      times: schema.softReserves.times,
    })
    .from(schema.softReserves)
    .where(eq(schema.softReserves.raidId, raidId))
    .orderBy(
      asc(schema.softReserves.createdAt),
      asc(schema.softReserves.characterId),
      asc(schema.softReserves.itemId)
    );

  // a double reserve is two picks: the player is listed twice on the item, and the item twice among their picks
  return eachReserve(rows);
}

// The raid's players: who is in the line-up, and who waits on the bench.
async function rosterOf(raidId: string) {
  return db()
    .select({
      characterId: schema.raidRoster.characterId,
      benched: schema.raidRoster.benched,
    })
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raidId));
}

// Names and classes by character id. Read from the characters themselves, so a player who has left keeps a name.
async function peopleOf(ids: string[]): Promise<Map<string, IBoardPerson>> {
  if (ids.length === 0) {
    return new Map();
  }

  const rows = await db()
    .select({
      characterId: schema.characters.id,
      name: schema.characters.firstName,
      cls: schema.characters.class,
    })
    .from(schema.characters)
    .where(inArray(schema.characters.id, ids));

  return new Map(rows.map((row) => [row.characterId, row]));
}

/**
 * Everyone's soft reserves on a raid, for every member of its community: the items that are reserved, held or
 * sold, each with who reserved it in the order they did, and every player of the raid with what they picked,
 * those who picked nothing included. After the raid starts it is the record of how the reserves stood.
 */
export async function reserveBoardOf(raid: RaidRow): Promise<IReserveBoard> {
  const picks = await picksInOrder(raid.id);
  const roster = await rosterOf(raid.id);
  const holds = await holdsOf(raid.id);
  const allSales = await salesOf(raid, null);
  const sales = allSales.filter((sale) => sale.status !== "rejected");
  const people = await peopleOf([
    ...new Set([
      ...roster.map((row) => row.characterId),
      ...picks.map((pick) => pick.characterId),
      ...holds.map((hold) => hold.characterId),
    ]),
  ]);
  const benched = new Map(roster.map((row) => [row.characterId, row.benched]));
  const playerIds = [
    ...new Set([
      ...roster.map((row) => row.characterId),
      ...picks.map((pick) => pick.characterId),
    ]),
  ];
  const marked = new Set([
    ...picks.map((pick) => pick.itemId),
    ...holds.map((hold) => hold.itemId),
    ...sales.map((sale) => sale.itemId),
  ]);
  const drops = await raidItems(raid.raidKey);
  const items = drops.filter((item) => marked.has(item.id));

  return {
    limit: raid.reserveLimit,
    locked: reservesLocked({
      override: raid.reservesLock,
      startsAt: raid.startsAt.getTime(),
      now: nowMs(),
    }),
    players: playerIds
      .flatMap((characterId) => {
        const person = people.get(characterId);

        return person === undefined
          ? []
          : [
              {
                ...person,
                standby: benched.get(characterId) === true,
                itemIds: picks
                  .filter((pick) => pick.characterId === characterId)
                  .map((pick) => pick.itemId),
              },
            ];
      })
      .toSorted((first, second) => first.name.localeCompare(second.name)),
    items: items.map((item) => {
      const hold = holds.find((entry) => entry.itemId === item.id);
      const sale = sales.find((entry) => entry.itemId === item.id);

      return {
        id: item.id,
        name: item.name,
        quality: item.quality,
        bossPosition: item.bossPosition,
        bossName: item.bossName,
        reservedBy: picks.flatMap((pick) => {
          const person = people.get(pick.characterId);

          return pick.itemId === item.id && person !== undefined
            ? [person]
            : [];
        }),
        heldFor:
          hold === undefined ? null : (people.get(hold.characterId) ?? null),
        sale:
          sale === undefined
            ? null
            : {
                status: sale.status,
                price: sale.price,
                buyer: sale.buyer?.name ?? null,
              },
      };
    }),
  };
}
