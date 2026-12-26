import { and, eq } from "drizzle-orm";
import { salesOf } from "./sales.service";
import { type IFreedReserve, type ISaleView } from "./sales.types";
import { frozen } from "./sales.utils";
import { votersOf } from "./sales-voters.service";
import { findSale, raidName } from "./sales-lookup.service";
import { recipientsOf } from "../holds";
import { type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { gold, tally } from "../../lib/sales/sales";
import { type SaleStatus } from "../../lib/sales/sales.types";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";

/** One player's vote. Only players in the raid vote; a vote can be changed while the vote is open. */
export async function voteOnSale(
  saleId: string,
  userId: string,
  yes: boolean
): Promise<{ status: SaleStatus }> {
  const sale = await findSale(saleId);

  if (!sale) {
    throw ApiErrors.notFound("that sale is gone");
  }

  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, sale.raidId));

  if (!raid) {
    throw ApiErrors.notFound("that raid is gone");
  }

  if (sale.status !== "voting" || frozen(raid)) {
    throw ApiErrors.conflict("this vote has closed");
  }

  const voters = await votersOf(raid);

  if (!voters.includes(userId)) {
    throw ApiErrors.forbidden("only players in this raid vote on its sales");
  }

  await db()
    .insert(schema.itemSaleVotes)
    .values({ saleId, userId, yes })
    .onConflictDoUpdate({
      target: [schema.itemSaleVotes.saleId, schema.itemSaleVotes.userId],
      set: { yes },
    });

  const status = await settle(raid, saleId);

  return { status };
}

/*
 * Closes the vote once it has passed or can not reach a majority any more, and tells the raid.
 */
export async function settle(
  raid: RaidRow,
  saleId: string
): Promise<SaleStatus> {
  const views = await salesOf(raid, null);
  const view = views.find((row) => row.id === saleId);

  if (view?.status !== "voting") {
    return view?.status ?? "rejected";
  }

  const { outcome } = tally(view.voters, view.yes, view.no);

  if (outcome === "open") {
    return "voting";
  }

  const status: SaleStatus = outcome === "passed" ? "for_sale" : "rejected";
  const name = await raidName(raid);
  const count = `${view.yes} of ${view.voters} said yes`;
  const freed = await closeVote(raid.id, saleId, view.itemId, status);

  for (const reserve of freed) {
    await db()
      .insert(schema.decisions)
      .values({
        raidId: raid.id,
        kind: "sale",
        subjectCharacterId: reserve.characterId,
        record: {
          title: `Your reserve on ${view.itemName} was freed`,
          rules: [
            `The raid voted to sell ${view.itemName} for ${gold(view.price)} (${count})`,
            "Items for sale cannot be soft-reserved",
          ],
        },
      });
  }

  await notifyDecided(raid, view, { status, count, name, freed });

  return status;
}

/*
 * Writes the outcome. An item for sale cannot be soft-reserved, so its existing reserves are freed in the same
 * transaction and returned, so their players can be told.
 */
async function closeVote(
  raidId: string,
  saleId: string,
  itemId: number,
  status: SaleStatus
): Promise<IFreedReserve[]> {
  return db().transaction(async (tx) => {
    await tx
      .update(schema.itemSales)
      .set({ status, decidedAt: new Date(nowMs()) })
      .where(eq(schema.itemSales.id, saleId));

    if (status !== "for_sale") {
      return [];
    }

    const reserves = await tx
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
          eq(schema.softReserves.raidId, raidId),
          eq(schema.softReserves.itemId, itemId)
        )
      );

    if (reserves.length > 0) {
      await tx
        .delete(schema.softReserves)
        .where(
          and(
            eq(schema.softReserves.raidId, raidId),
            eq(schema.softReserves.itemId, itemId)
          )
        );
    }

    return reserves;
  });
}

async function notifyDecided(
  raid: RaidRow,
  view: ISaleView,
  outcome: {
    status: SaleStatus;
    count: string;
    name: string;
    freed: IFreedReserve[];
  }
): Promise<void> {
  const passed = outcome.status === "for_sale";
  const lostUserIds = new Set(outcome.freed.map((reserve) => reserve.userId));

  const recipients = await recipientsOf(raid);

  await queueMessages(
    recipients.map((userId) => ({
      userId,
      kind: "sale-decided",
      raidId: raid.id,
      payload: {
        itemName: view.itemName,
        price: view.price,
        raidName: outcome.name,
        passed,
        count: outcome.count,
        freed: lostUserIds.has(userId),
      },
      text: passed
        ? `${view.itemName} from ${outcome.name} is for sale for ${gold(view.price)} (${outcome.count}).`
        : `${view.itemName} from ${outcome.name} will not be sold (${outcome.count}).`,
    }))
  );
}
