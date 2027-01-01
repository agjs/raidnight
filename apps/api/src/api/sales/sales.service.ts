import { and, asc, eq, inArray } from "drizzle-orm";
import { votersOf } from "./sales-voters.service";
import {
  type ISaleListRow,
  type ISaleRow,
  type ISaleView,
} from "./sales.types";
import { frozen, parseSaleStatus } from "./sales.utils";
import { type RaidRow } from "../raids";
import { actingName } from "../../clients/postgres/acting-name";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireValue } from "../../lib/collections/require";
import { tally } from "../../lib/sales/sales";

/** Every sale of a raid, as the given user sees it (their own vote, whether they may vote). */
export async function salesOf(
  raid: RaidRow,
  viewerUserId: string | null
): Promise<ISaleView[]> {
  const rows = await saleListRows(raid.id);

  if (rows.length === 0) {
    return [];
  }

  const voters = await votersOf(raid);
  const votes = await db()
    .select()
    .from(schema.itemSaleVotes)
    .where(
      inArray(
        schema.itemSaleVotes.saleId,
        rows.map((row) => row.id)
      )
    );
  const buyers = await buyerNames(rows);

  return rows.map((row) => {
    // only votes of players still in the raid count
    const counted = votes.filter(
      (vote) => vote.saleId === row.id && voters.includes(vote.userId)
    );
    const yes = counted.filter((vote) => vote.yes).length;
    const no = counted.length - yes;
    const mine =
      viewerUserId === null
        ? undefined
        : counted.find((vote) => vote.userId === viewerUserId);

    return {
      id: row.id,
      itemId: row.itemId,
      itemName: row.itemName,
      price: row.price,
      note: row.note,
      status: requireValue(
        parseSaleStatus(row.status),
        `the status of sale ${row.id}`
      ),
      proposedBy: row.proposedBy,
      yes,
      no,
      voters: voters.length,
      needed: tally(voters.length, yes, no).needed,
      myVote: mine ? mine.yes : null,
      canVote:
        row.status === "voting" &&
        viewerUserId !== null &&
        voters.includes(viewerUserId) &&
        !frozen(raid),
      buyer: buyerOf(row, buyers),
    };
  });
}

/** The sale that stops an item being reserved: one that is up for sale or sold. A vote in progress does not. */
export async function saleBlocking(
  raidId: string,
  itemId: number
): Promise<ISaleRow | null> {
  const [row] = await db()
    .select()
    .from(schema.itemSales)
    .where(
      and(
        eq(schema.itemSales.raidId, raidId),
        eq(schema.itemSales.itemId, itemId)
      )
    );

  if (!row) {
    return null;
  }

  return row.status === "for_sale" || row.status === "sold" ? row : null;
}

async function saleListRows(raidId: string): Promise<ISaleListRow[]> {
  return db()
    .select({
      id: schema.itemSales.id,
      itemId: schema.itemSales.itemId,
      itemName: schema.items.name,
      price: schema.itemSales.priceGold,
      note: schema.itemSales.note,
      status: schema.itemSales.status,
      proposedBy: actingName,
      buyerCharacterId: schema.itemSales.buyerCharacterId,
    })
    .from(schema.itemSales)
    .innerJoin(schema.items, eq(schema.items.id, schema.itemSales.itemId))
    .innerJoin(
      schema.users,
      eq(schema.users.id, schema.itemSales.proposedByUserId)
    )
    .where(eq(schema.itemSales.raidId, raidId))
    .orderBy(asc(schema.items.name));
}

// Buyer names for the sales that have a buyer, keyed by character id.
async function buyerNames(rows: ISaleListRow[]): Promise<Map<string, string>> {
  const buyerIds = rows.flatMap((row) =>
    row.buyerCharacterId === null ? [] : [row.buyerCharacterId]
  );

  if (buyerIds.length === 0) {
    return new Map<string, string>();
  }

  const buyers = await db()
    .select({
      id: schema.characters.id,
      name: schema.characters.firstName,
    })
    .from(schema.characters)
    .where(inArray(schema.characters.id, buyerIds));

  return new Map(buyers.map((buyer) => [buyer.id, buyer.name]));
}

function buyerOf(
  row: ISaleListRow,
  buyers: Map<string, string>
): ISaleView["buyer"] {
  if (row.buyerCharacterId === null) {
    return null;
  }

  return {
    characterId: row.buyerCharacterId,
    name: buyers.get(row.buyerCharacterId) ?? "a player",
  };
}
