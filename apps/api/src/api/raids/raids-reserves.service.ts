import { and, eq } from "drizzle-orm";
import { holdFor } from "../holds";
import { saleBlocking } from "../sales";
import { forFaction, raidItems } from "./raids-loot.service";
import { picksOf } from "./raids-picks.service";
import { removalOf } from "./raids-removals.service";
import { type ICharacterRow, type RaidRow } from "./raids-detail.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { reservesLocked, canReserve } from "../../lib/reserves/reserves";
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
    locked: isLockedNow(raid),
    remove: false,
    held: hold !== null,
  });
  const selling = hold ? null : await saleBlocking(raid.id, item.id);

  if (selling && !picks.includes(item.id)) {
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
    .onConflictDoNothing();

  return { picks: [...picks, item.id] };
}

/** Removes the character's soft-reserve of an item in this raid, if the rules allow it. */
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

  await db()
    .delete(schema.softReserves)
    .where(
      and(
        eq(schema.softReserves.raidId, raid.id),
        eq(schema.softReserves.characterId, char.id),
        eq(schema.softReserves.itemId, itemId)
      )
    );

  return { picks: picks.filter((entry) => entry !== itemId) };
}
