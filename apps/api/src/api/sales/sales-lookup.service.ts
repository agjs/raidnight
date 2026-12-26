import { and, eq } from "drizzle-orm";
import { raidDetail, type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { type ISaleRow } from "./sales.types";

export async function raidName(raid: RaidRow): Promise<string> {
  const { def } = await raidDetail(raid);

  return def.name;
}

export async function itemNameOf(itemId: number): Promise<string | undefined> {
  const [item] = await db()
    .select({ name: schema.items.name })
    .from(schema.items)
    .where(eq(schema.items.id, itemId));

  return item?.name;
}

export async function findSale(saleId: string): Promise<ISaleRow | undefined> {
  const [sale] = await db()
    .select()
    .from(schema.itemSales)
    .where(eq(schema.itemSales.id, saleId));

  return sale;
}

export async function findSaleInRaid(
  raidId: string,
  saleId: string
): Promise<ISaleRow | undefined> {
  const [sale] = await db()
    .select()
    .from(schema.itemSales)
    .where(
      and(eq(schema.itemSales.id, saleId), eq(schema.itemSales.raidId, raidId))
    );

  return sale;
}
