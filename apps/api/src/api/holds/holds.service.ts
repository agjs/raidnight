import { and, asc, eq } from "drizzle-orm";

import {
  type IHoldActor,
  type IHoldFacts,
  type IHoldView,
  type ISetHoldInput,
} from "./holds.types";
import { characterRows, raidDetail, signupsFor, type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { RAID_STARTED_MESSAGE } from "./holds.constants";
import { ApiErrors } from "../../lib/errors";
import { holdReason, holdsFrozen } from "../../lib/holds/holds";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";

// Every hold on a raid, in loot order.
export async function holdsOf(raidId: string): Promise<IHoldView[]> {
  const rows = await db()
    .select({
      itemId: schema.itemHolds.itemId,
      itemName: schema.items.name,
      characterId: schema.itemHolds.characterId,
      firstName: schema.characters.firstName,
      reason: schema.itemHolds.reason,
      setBy: schema.users.displayName,
      createdAt: schema.itemHolds.createdAt,
    })
    .from(schema.itemHolds)
    .innerJoin(schema.items, eq(schema.items.id, schema.itemHolds.itemId))
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.itemHolds.characterId)
    )
    .innerJoin(schema.users, eq(schema.users.id, schema.itemHolds.setByUserId))
    .where(eq(schema.itemHolds.raidId, raidId))
    .orderBy(asc(schema.items.name), asc(schema.itemHolds.itemId));

  return rows.map((row) => ({
    itemId: row.itemId,
    itemName: row.itemName,
    characterId: row.characterId,
    heldFor: row.firstName,
    reason: row.reason,
    setBy: row.setBy,
    setAt: row.createdAt.toISOString(),
  }));
}

export async function holdFor(
  raidId: string,
  itemId: number
): Promise<IHoldView | null> {
  const holds = await holdsOf(raidId);

  return holds.find((hold) => hold.itemId === itemId) ?? null;
}

// Signed and rostered players of a raid: the people a raid-wide notice goes to (one user once each).
export async function recipientsOf(raid: RaidRow): Promise<string[]> {
  const chars = await characterRows(raid.communityId);
  const signups = await signupsFor(raid, chars);
  const rostered = await db()
    .select({ userId: schema.characters.userId })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(
      and(
        eq(schema.raidRoster.raidId, raid.id),
        eq(schema.raidRoster.benched, false)
      )
    );

  return [
    ...new Set([
      ...signups
        .filter((signup) => signup.counted)
        .map((signup) => signup.character.userId),
      ...rostered.map((entry) => entry.userId),
    ]),
  ];
}

// Players with a character can hold an item; a hold names them by their first name, as the rest of the app does.
async function playerOrThrow(characterId: string) {
  const rows = await db()
    .select({
      id: schema.characters.id,
      userId: schema.characters.userId,
      firstName: schema.characters.firstName,
    })
    .from(schema.characters)
    .where(eq(schema.characters.id, characterId));
  const player = rows.at(0);

  if (player === undefined) {
    throw ApiErrors.badRequest("no such player");
  }

  return player;
}

// Holds can change until the raid starts, and not after it has been ended.
function requireHoldsOpen(raid: RaidRow): void {
  if (holdsFrozen(raid.startsAt.getTime(), nowMs()) || raid.status === "done") {
    throw ApiErrors.badRequest(RAID_STARTED_MESSAGE);
  }
}

// The item has to be one that drops in this raid; returns its id and name.
async function dropOf(raid: RaidRow, itemId: number) {
  const rows = await db()
    .select({ id: schema.items.id, name: schema.items.name })
    .from(schema.bossDrops)
    .innerJoin(schema.items, eq(schema.items.id, schema.bossDrops.itemId))
    .innerJoin(schema.bosses, eq(schema.bosses.id, schema.bossDrops.bossId))
    .where(
      and(eq(schema.bosses.raidKey, raid.raidKey), eq(schema.items.id, itemId))
    )
    .limit(1);
  const drop = rows.at(0);

  if (drop === undefined) {
    throw ApiErrors.badRequest("that item does not drop in this raid");
  }

  return drop;
}

// The hold's decision record and the freed players' records, written inside the hold's transaction.
function holdRecordsFor(input: {
  raidId: string;
  holderId: string;
  itemName: string;
  holderName: string;
  actorName: string;
  reason: string | null;
  freedCharacterIds: readonly string[];
}) {
  const holdRecord = {
    raidId: input.raidId,
    kind: "hold",
    subjectCharacterId: input.holderId,
    record: {
      title: `${input.itemName} is held for you`,
      rules: [
        `Set by ${input.actorName}`,
        ...(input.reason !== null ? [`Reason: ${input.reason}`] : []),
      ],
    },
  };
  const freedRecords = input.freedCharacterIds.map((characterId) => ({
    raidId: input.raidId,
    kind: "hold",
    subjectCharacterId: characterId,
    record: {
      title: `Your reserve on ${input.itemName} was freed`,
      rules: [
        `${input.itemName} is held for ${input.holderName}, set by ${input.actorName}`,
        "Held items cannot be soft-reserved",
      ],
    },
  }));

  return [holdRecord, ...freedRecords];
}

export async function setHold(
  raid: RaidRow,
  actor: IHoldActor,
  input: ISetHoldInput
) {
  requireHoldsOpen(raid);

  const drop = await dropOf(raid, input.itemId);
  const holder = await playerOrThrow(input.characterId);
  const reason = holdReason(input.reason);

  if (!reason.ok) {
    throw ApiErrors.badRequest(reason.error);
  }

  const [sale] = await db()
    .select({ status: schema.itemSales.status })
    .from(schema.itemSales)
    .where(
      and(
        eq(schema.itemSales.raidId, raid.id),
        eq(schema.itemSales.itemId, drop.id)
      )
    );

  if (sale !== undefined && sale.status !== "rejected") {
    throw ApiErrors.conflict(
      `${drop.name} has a sale in this raid; take it off sale first`
    );
  }

  const existing = await holdFor(raid.id, drop.id);

  if (existing !== null) {
    throw ApiErrors.conflict(
      `${drop.name} is already held for ${existing.heldFor}; remove that hold first`
    );
  }

  const { def } = await raidDetail(raid);
  const raidName = def.name;
  const facts: IHoldFacts = {
    itemName: drop.name,
    heldFor: holder.firstName,
    setBy: actor.name,
    reason: reason.reason,
    raidName,
    raidId: raid.id,
  };
  const freed = await db().transaction(async (tx) => {
    await tx.insert(schema.itemHolds).values({
      raidId: raid.id,
      itemId: drop.id,
      characterId: holder.id,
      reason: reason.reason,
      setByUserId: actor.id,
    });
    const picks = await tx
      .select({
        characterId: schema.softReserves.characterId,
        userId: schema.characters.userId,
      })
      .from(schema.softReserves)
      .innerJoin(
        schema.characters,
        eq(schema.characters.id, schema.softReserves.characterId)
      )
      .where(
        and(
          eq(schema.softReserves.raidId, raid.id),
          eq(schema.softReserves.itemId, drop.id)
        )
      );

    if (picks.length > 0) {
      await tx
        .delete(schema.softReserves)
        .where(
          and(
            eq(schema.softReserves.raidId, raid.id),
            eq(schema.softReserves.itemId, drop.id)
          )
        );
    }

    await tx.insert(schema.decisions).values(
      holdRecordsFor({
        raidId: raid.id,
        holderId: holder.id,
        itemName: drop.name,
        holderName: holder.firstName,
        actorName: actor.name,
        reason: reason.reason,
        freedCharacterIds: picks.map((pick) => pick.characterId),
      })
    );

    return picks;
  });

  // Players who had a soft reserve on it lose it: each is told which item, for whom, by whom, and that the pick is freed.
  await queueMessages(
    freed.map((pick) => ({
      userId: pick.userId,
      kind: "item-held",
      raidId: raid.id,
      payload: { ...facts, freed: true },
      text: `${drop.name} in ${raidName} is held for ${holder.firstName}, set by ${actor.name}. Your soft reserve on it was freed.`,
    }))
  );

  if (raid.status === "confirmed") {
    const notified = new Set(freed.map((pick) => pick.userId));

    await announceChange(raid, facts, "set", notified);
  }

  return { held: true as const, freed: freed.length };
}

export async function removeHold(
  raid: RaidRow,
  actor: IHoldActor,
  itemId: number
) {
  requireHoldsOpen(raid);

  const hold = await holdFor(raid.id, itemId);

  if (hold === null) {
    throw ApiErrors.notFound("that item is not held in this raid");
  }

  const { def } = await raidDetail(raid);
  const facts: IHoldFacts = {
    itemName: hold.itemName,
    heldFor: hold.heldFor,
    setBy: actor.name,
    reason: hold.reason,
    raidName: def.name,
    raidId: raid.id,
  };

  await db().transaction(async (tx) => {
    await tx
      .delete(schema.itemHolds)
      .where(
        and(
          eq(schema.itemHolds.raidId, raid.id),
          eq(schema.itemHolds.itemId, itemId)
        )
      );
    await tx.insert(schema.decisions).values({
      raidId: raid.id,
      kind: "hold",
      subjectCharacterId: hold.characterId,
      record: {
        title: `The hold on ${hold.itemName} is removed`,
        rules: [`Removed by ${actor.name}`],
      },
    });
  });

  if (raid.status === "confirmed") {
    await announceChange(raid, facts, "removed", new Set());
  }

  return { removed: true as const };
}

// Raid-wide notice for a confirmed raid: every signed or rostered player, except those already told.
async function announceChange(
  raid: RaidRow,
  facts: IHoldFacts,
  action: "set" | "removed",
  skip: ReadonlySet<string>
) {
  const recipients = await recipientsOf(raid);
  const users = recipients.filter((userId) => !skip.has(userId));

  await queueMessages(
    users.map((userId) => ({
      userId,
      kind: "item-hold-changed",
      raidId: raid.id,
      payload: { ...facts, action },
      text:
        action === "set"
          ? `${facts.itemName} in ${facts.raidName} is held for ${facts.heldFor}, set by ${facts.setBy}.`
          : `The hold on ${facts.itemName} in ${facts.raidName} is removed, set by ${facts.setBy}.`,
    }))
  );
}
