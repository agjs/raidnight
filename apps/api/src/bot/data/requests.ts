import { eq } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { raidInfo } from "./raids";

// A boss request with its raid, who asked and which boss; null when there is no such request.
export async function requestRow(requestId: string) {
  const [request] = await db()
    .select()
    .from(schema.bossRequests)
    .where(eq(schema.bossRequests.id, requestId));

  if (!request) {
    return null;
  }

  const raid = await raidInfo(request.raidId);
  const [asker] = await db()
    .select({ name: schema.characters.firstName })
    .from(schema.characters)
    .where(eq(schema.characters.id, request.characterId));
  const [boss] = await db()
    .select({ name: schema.bosses.name })
    .from(schema.bosses)
    .where(eq(schema.bosses.id, request.bossId));

  return {
    req: request,
    raid,
    from: asker?.name ?? "A player",
    bossName: boss?.name ?? "a boss",
  };
}
