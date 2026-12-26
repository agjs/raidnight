import { eq } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { raidInfo } from "./raids";

// A spot offer with the raid it is for; null when there is no such offer.
export async function offerRow(offerId: string) {
  const [offer] = await db()
    .select()
    .from(schema.spotOffers)
    .where(eq(schema.spotOffers.id, offerId));

  if (!offer) {
    return null;
  }

  const raid = await raidInfo(offer.raidId);

  return { offer, raid };
}
