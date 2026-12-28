import { and, eq } from "drizzle-orm";
import { recipientsOf } from "../holds";
import { refuseRemoved, type RaidRow } from "../raids";
import { findSale, itemNameOf, raidName } from "./sales-lookup.service";
import { type IBuyer, type ISaleRow } from "./sales.types";
import { frozen } from "./sales.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { gold } from "../../lib/sales/sales";
import { queueMessages } from "../../queues/notify";

/** A member claims an item that is for sale. First come, first served; the buyer gets a spot in the raid. */
export async function buySale(
  saleId: string,
  buyer: IBuyer
): Promise<{ ok: true }> {
  const sale = await findSale(saleId);

  if (!sale) {
    throw ApiErrors.notFound("that sale is gone");
  }

  const raid = await raidOfSale(sale);

  if (sale.status !== "for_sale") {
    throw ApiErrors.conflict("this item is not for sale");
  }

  if (sale.buyerCharacterId !== null) {
    throw ApiErrors.conflict("this item already has a buyer");
  }

  // buying an item signs the buyer up: not for a raid a leader took them out of
  await refuseRemoved(raid.id, buyer.userId);

  const itemName = (await itemNameOf(sale.itemId)) ?? "the item";

  if (!(await claimSale(saleId, buyer.characterId))) {
    throw ApiErrors.conflict("this item is not for sale");
  }

  // the buyer comes to the raid: counted in, and pinned so a roster keeps them
  await seatBuyer(raid, buyer);

  const name = await raidName(raid);

  await db()
    .insert(schema.decisions)
    .values({
      raidId: raid.id,
      kind: "sale",
      subjectCharacterId: buyer.characterId,
      record: {
        title: `You are buying ${itemName} for ${gold(sale.priceGold)}`,
        rules: [
          "The raid voted to sell it",
          "A buyer has a spot in the raid",
          "If it drops, the leader loots it and trades it to you for the gold",
        ],
      },
    });
  await notifyBuyer(raid, buyer, { sale, itemName, name });

  return { ok: true };
}

// The raid a sale belongs to; a sale whose raid is gone or has started cannot be bought.
async function raidOfSale(sale: ISaleRow): Promise<RaidRow> {
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, sale.raidId));

  if (!raid || frozen(raid)) {
    throw ApiErrors.conflict("the raid has started");
  }

  return raid;
}

// Sets the buyer only while the sale is still for sale and unclaimed, so a second claim finds it taken.
async function claimSale(
  saleId: string,
  characterId: string
): Promise<boolean> {
  const changed = await db()
    .update(schema.itemSales)
    .set({ buyerCharacterId: characterId })
    .where(
      and(
        eq(schema.itemSales.id, saleId),
        eq(schema.itemSales.status, "for_sale")
      )
    )
    .returning({ id: schema.itemSales.id });

  return changed.length > 0;
}

async function seatBuyer(raid: RaidRow, buyer: IBuyer): Promise<void> {
  await db().transaction(async (tx) => {
    await tx
      .insert(schema.raidAnswers)
      .values({
        raidId: raid.id,
        userId: buyer.userId,
        characterId: buyer.characterId,
        answer: "in",
      })
      .onConflictDoUpdate({
        target: [schema.raidAnswers.raidId, schema.raidAnswers.userId],
        set: {
          characterId: buyer.characterId,
          answer: "in",
          lateCancel: false,
        },
      });
    await tx
      .insert(schema.raidRoster)
      .values({
        raidId: raid.id,
        characterId: buyer.characterId,
        benched: false,
        pinned: "in",
      })
      .onConflictDoUpdate({
        target: [schema.raidRoster.raidId, schema.raidRoster.characterId],
        set: { benched: false, pinned: "in" },
      });
  });
}

// Tells the buyer and everyone else in the raid, the leader included.
async function notifyBuyer(
  raid: RaidRow,
  buyer: IBuyer,
  info: { sale: ISaleRow; itemName: string; name: string }
): Promise<void> {
  const { sale, itemName, name } = info;
  const everyone = new Set(
    [...(await recipientsOf(raid)), buyer.userId, raid.leaderUserId].filter(
      (userId): userId is string => typeof userId === "string"
    )
  );

  await queueMessages(
    [...everyone].map((userId) => ({
      userId,
      kind: "sale-buyer",
      raidId: raid.id,
      payload: {
        itemName,
        price: sale.priceGold,
        raidName: name,
        buyer: buyer.name,
        you: userId === buyer.userId,
      },
      text:
        userId === buyer.userId
          ? `You are buying ${itemName} from ${name} for ${gold(sale.priceGold)}. You have a spot in the raid.`
          : `${buyer.name} is buying ${itemName} from ${name} for ${gold(sale.priceGold)} and joins the raid.`,
    }))
  );
}
