import { and, eq, sql } from "drizzle-orm";
import { holdFor } from "../holds";
import { saleBlocking } from "../sales";
import { forFaction, raidItems } from "./raids-loot.service";
import { picksOf } from "./raids-picks.service";
import { removalOf } from "./raids-removals.service";
import { type ICharacterRow, type RaidRow } from "./raids-detail.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import {
  canReserve,
  reservesLocked,
  timesPicked,
} from "../../lib/reserves/reserves";
import { nowMs } from "../../lib/time/now";

function isLockedNow(raid: RaidRow): boolean {
  return reservesLocked({
    override: raid.reservesLock,
    startsAt: raid.startsAt.getTime(),
    now: nowMs(),
  });
}

/** Soft-reserves an item for the character in this raid, if the rules allow it. */
export async function reserveItemFor(
  raid: RaidRow,
  char: ICharacterRow,
  itemId: number
) {
  // out of the raid by a leader's decision: nothing to reserve for until a leader adds them back
  if ((await removalOf(raid.id, char.userId)) !== null) {
    throw ApiErrors.conflict(
      "A leader removed you from this raid, so you cannot reserve in it."
    );
  }

  const items = forFaction(await raidItems(raid.raidKey), char.faction);
  const item = items.find((itemRow) => itemRow.id === itemId);

  if (!item) {
    throw ApiErrors.notFound("that item does not drop in this raid");
  }

  const picks = await picksOf(raid.id, char.id);
  const hold = await holdFor(raid.id, item.id);
  const verdict = canReserve({
    item,
    characterClass: char.cls,
    picks,
    itemId: item.id,
    limit: raid.reserveLimit,
    perItem: raid.reservePerItem,
    locked: isLockedNow(raid),
    remove: false,
    held: hold !== null,
  });
  const selling = hold ? null : await saleBlocking(raid.id, item.id);

  if (selling && verdict.ok) {
    throw ApiErrors.conflict(
      "For sale: an item the raid sells cannot be soft-reserved"
    );
  }

  if (!verdict.ok && verdict.reason === "held") {
    throw ApiErrors.conflict(
      `Held for ${hold?.heldFor ?? ""}: a held item cannot be soft-reserved`
    );
  }

  if (!verdict.ok) {
    throw verdict.reason === "locked"
      ? ApiErrors.locked(`cannot reserve: ${verdict.reason}`)
      : ApiErrors.conflict(`cannot reserve: ${verdict.reason}`);
  }

  await db()
    .insert(schema.softReserves)
    .values({ raidId: raid.id, characterId: char.id, itemId: item.id })
    // a second reserve on the same item (a raid that allows doubles) counts up the one row
    .onConflictDoUpdate({
      target: [
        schema.softReserves.raidId,
        schema.softReserves.characterId,
        schema.softReserves.itemId,
      ],
      set: { times: sql`${schema.softReserves.times} + 1` },
    });

  return { picks: [...picks, item.id] };
}

/** Removes one of the character's soft reserves on an item in this raid, if the rules allow it. */
export async function removeReserveFor(
  raid: RaidRow,
  char: ICharacterRow,
  itemId: number
) {
  const picks = await picksOf(raid.id, char.id);
  const verdict = canReserve({
    item: { classes: [], onlyClasses: null },
    characterClass: char.cls,
    picks,
    itemId,
    limit: raid.reserveLimit,
    locked: isLockedNow(raid),
    remove: true,
  });

  if (!verdict.ok) {
    throw verdict.reason === "locked"
      ? ApiErrors.locked(`cannot remove: ${verdict.reason}`)
      : ApiErrors.notFound(`cannot remove: ${verdict.reason}`);
  }

  const left = timesPicked(picks, itemId) - 1;

  // a double reserve loses one of its two; the last one takes the row with it
  await (left > 0
    ? keepTimes(raid.id, char.id, itemId, left)
    : dropReserve(raid.id, char.id, itemId));
  const at = picks.indexOf(itemId);

  return { picks: picks.filter((_, index) => index !== at) };
}

function reserveRow(raidId: string, characterId: string, itemId: number) {
  return and(
    eq(schema.softReserves.raidId, raidId),
    eq(schema.softReserves.characterId, characterId),
    eq(schema.softReserves.itemId, itemId)
  );
}

async function keepTimes(
  raidId: string,
  characterId: string,
  itemId: number,
  times: number
): Promise<void> {
  await db()
    .update(schema.softReserves)
    .set({ times })
    .where(reserveRow(raidId, characterId, itemId));
}

async function dropReserve(
  raidId: string,
  characterId: string,
  itemId: number
): Promise<void> {
  await db()
    .delete(schema.softReserves)
    .where(reserveRow(raidId, characterId, itemId));
}
