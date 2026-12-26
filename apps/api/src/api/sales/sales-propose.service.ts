import { and, eq } from "drizzle-orm";
import { holdFor } from "../holds";
import { type RaidRow } from "../raids";
import { raidName } from "./sales-lookup.service";
import { settle } from "./sales-votes.service";
import { votersOf } from "./sales-voters.service";
import {
  type IActor,
  type IDroppedItem,
  type IProposal,
  type ISaleRow,
} from "./sales.types";
import { frozen } from "./sales.utils";
import { queueMessages } from "../../queues/notify";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import { gold, saleNote, salePrice } from "../../lib/sales/sales";

/** A leader proposes selling one item at a price. The raid's players are asked to vote. */
export async function proposeSale(
  raid: RaidRow,
  actor: IActor,
  input: IProposal
): Promise<{ saleId: string }> {
  if (frozen(raid)) {
    throw ApiErrors.badRequest(
      "the raid has started; nothing more can be put up for sale"
    );
  }

  const price = salePrice(input.price);

  if (!price.ok) {
    throw ApiErrors.badRequest(price.error);
  }

  const note = saleNote(input.note);

  if (!note.ok) {
    throw ApiErrors.badRequest(note.error);
  }

  const item = await droppedItemOf(raid, input.itemId);
  const hold = await holdFor(raid.id, item.id);

  if (hold) {
    throw ApiErrors.conflict(
      `${item.name} is held for ${hold.heldFor}; remove that hold first`
    );
  }

  const existing = await latestSaleOf(raid.id, item.id);

  if (existing && existing.status !== "rejected") {
    throw ApiErrors.conflict(`${item.name} already has a sale in this raid`);
  }

  const voters = await votersOf(raid);
  const sale = await writeProposal(raid, actor, item.id, existing, {
    gold: price.gold,
    note: note.note,
    proposerVotes: voters.includes(actor.id),
  });
  const name = await raidName(raid);

  await queueMessages(
    voters
      .filter((userId) => userId !== actor.id)
      .map((userId) => ({
        userId,
        kind: "sale-vote",
        raidId: raid.id,
        payload: {
          saleId: sale.id,
          itemName: item.name,
          price: price.gold,
          note: note.note,
          proposedBy: actor.name,
          raidName: name,
        },
        text: `${actor.name} proposes selling ${item.name} from ${name} for ${gold(price.gold)}. Vote on the raid page.`,
      }))
  );
  await settle(raid, sale.id);

  return { saleId: sale.id };
}

// The item must drop in this raid; the first matching drop is the one named.
async function droppedItemOf(
  raid: RaidRow,
  itemId: number
): Promise<IDroppedItem> {
  const [drop] = await db()
    .select({ id: schema.items.id, name: schema.items.name })
    .from(schema.bossDrops)
    .innerJoin(schema.items, eq(schema.items.id, schema.bossDrops.itemId))
    .innerJoin(schema.bosses, eq(schema.bosses.id, schema.bossDrops.bossId))
    .where(
      and(eq(schema.bosses.raidKey, raid.raidKey), eq(schema.items.id, itemId))
    )
    .limit(1);

  if (!drop) {
    throw ApiErrors.badRequest("that item does not drop in this raid");
  }

  return drop;
}

async function latestSaleOf(
  raidId: string,
  itemId: number
): Promise<ISaleRow | undefined> {
  const [existing] = await db()
    .select()
    .from(schema.itemSales)
    .where(
      and(
        eq(schema.itemSales.raidId, raidId),
        eq(schema.itemSales.itemId, itemId)
      )
    );

  return existing;
}

/*
 * Replaces a rejected sale of the same item, then records the proposal. The proposer's own yes is counted when
 * they are in the raid, in the same transaction.
 */
async function writeProposal(
  raid: RaidRow,
  actor: IActor,
  itemId: number,
  existing: ISaleRow | undefined,
  proposal: { gold: number; note: string | null; proposerVotes: boolean }
): Promise<ISaleRow> {
  return db().transaction(async (tx) => {
    if (existing) {
      await tx
        .delete(schema.itemSales)
        .where(eq(schema.itemSales.id, existing.id));
    }

    const row = requireFirst(
      await tx
        .insert(schema.itemSales)
        .values({
          raidId: raid.id,
          itemId,
          priceGold: proposal.gold,
          note: proposal.note,
          proposedByUserId: actor.id,
        })
        .returning(),
      "row"
    );

    if (proposal.proposerVotes) {
      await tx
        .insert(schema.itemSaleVotes)
        .values({ saleId: row.id, userId: actor.id, yes: true });
    }

    return row;
  });
}
