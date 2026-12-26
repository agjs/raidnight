import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { eq } from "drizzle-orm";
import { recipientsOf } from "../holds";
import { type RaidRow } from "../raids";
import { findSaleInRaid, itemNameOf, raidName } from "./sales-lookup.service";
import { type IActor, type ISaleRow } from "./sales.types";
import { frozen } from "./sales.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { gold } from "../../lib/sales/sales";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";

/** A leader takes an item off sale, or clears its buyer, before the raid starts. */
export async function withdrawSale(
  raid: RaidRow,
  actor: IActor,
  saleId: string,
  what: "sale" | "buyer"
): Promise<{ ok: true }> {
  const sale = await findSaleInRaid(raid.id, saleId);

  if (!sale) {
    throw ApiErrors.notFound("that sale is gone");
  }

  if (frozen(raid)) {
    throw ApiErrors.badRequest("the raid has started");
  }

  const itemName = await itemNameOf(sale.itemId);
  const name = await raidName(raid);

  if (what === "buyer") {
    await clearBuyer(sale);
  } else {
    await db().delete(schema.itemSales).where(eq(schema.itemSales.id, saleId));
  }

  const recipients = await recipientsOf(raid);

  await queueMessages(
    recipients.map((userId) => ({
      userId,
      kind: "sale-withdrawn",
      raidId: raid.id,
      payload: { itemName, raidName: name, by: actor.name, what },
      text: withdrawnText(what, {
        itemName: itemName ?? "the item",
        raidTitle: name,
        actorName: actor.name,
        priceGold: sale.priceGold,
      }),
    }))
  );

  return { ok: true };
}

/** After the raid: the leader records that the gold changed hands. */
export async function markSold(
  raid: RaidRow,
  saleId: string
): Promise<{ ok: true }> {
  const sale = await findSaleInRaid(raid.id, saleId);

  if (!sale) {
    throw ApiErrors.notFound("that sale is gone");
  }

  if (sale.status !== "for_sale" || sale.buyerCharacterId === null) {
    throw ApiErrors.conflict("only an item with a buyer can be marked sold");
  }

  await db()
    .update(schema.itemSales)
    .set({ status: "sold", decidedAt: new Date(nowMs()) })
    .where(eq(schema.itemSales.id, saleId));

  void auditLogService.record({
    userId: null,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.SALE_MARKED_SOLD,
    resource: `sale:${saleId}`,
  });

  return { ok: true };
}

async function clearBuyer(sale: ISaleRow): Promise<void> {
  if (sale.buyerCharacterId === null) {
    throw ApiErrors.conflict("this item has no buyer");
  }

  await db()
    .update(schema.itemSales)
    .set({ buyerCharacterId: null })
    .where(eq(schema.itemSales.id, sale.id));
}

function withdrawnText(
  what: "sale" | "buyer",
  info: {
    itemName: string;
    raidTitle: string;
    actorName: string;
    priceGold: number;
  }
): string {
  const { itemName, raidTitle, actorName, priceGold } = info;

  return what === "buyer"
    ? `${itemName} from ${raidTitle} is for sale again for ${gold(priceGold)}: ${actorName} cleared the buyer.`
    : `${itemName} from ${raidTitle} is no longer for sale, set by ${actorName}. It can be reserved again.`;
}
