import { and, eq, inArray, or } from "drizzle-orm";
import { openIds } from "./loot-replacement.service";
import { raidDetail, type ICharacterRow, type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst } from "../../lib/collections/require";
import { type Role } from "../../lib/roles/roles.types";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";
import { enqueue } from "../../queues/runner";

// Offers the spot to one player: the offer row, the message, and the job that closes it when time runs out.
export async function openOffer(
  raid: RaidRow,
  character: ICharacterRow,
  role: Role,
  minutes: number,
  now: number = nowMs()
): Promise<string> {
  const expiresAt = new Date(
    Math.min(now + minutes * 60_000, raid.startsAt.getTime())
  );
  const row = requireFirst(
    await db()
      .insert(schema.spotOffers)
      .values({
        raidId: raid.id,
        characterId: character.id,
        kind: "replacement",
        role,
        expiresAt,
      })
      .returning({ id: schema.spotOffers.id }),
    "row"
  );
  const { def } = await raidDetail(raid);

  await queueMessages([
    {
      userId: character.userId,
      kind: "replacement-offer",
      raidId: raid.id,
      payload: { offerId: row.id },
      text: `A spot opened in ${def.name}. Tap to take it or pass.`,
    },
  ]);
  await enqueue("offer-check", { offerId: row.id }, expiresAt);

  return row.id;
}

// Taking the spot closes the other open offers for the same spot.
export async function closeOtherOffers(
  raidId: string,
  role: Role,
  exceptOfferId: string,
  now: number = nowMs()
): Promise<void> {
  const otherOpenIds = await openIds(raidId, role, exceptOfferId);

  if (otherOpenIds.length === 0) {
    return;
  }

  await db()
    .update(schema.spotOffers)
    .set({ status: "expired", decidedAt: new Date(now) })
    .where(inArray(schema.spotOffers.id, otherOpenIds));
}

/*
 * A leader filled a place by signing a player up: the open offers for that place are closed, and so is any open
 * offer to the player who now has it. Nobody else is offered the place after this.
 */
export async function closeFilledOffers(
  raidId: string,
  filled: { roles: Role[]; characterId: string },
  now: number = nowMs()
): Promise<void> {
  await db()
    .update(schema.spotOffers)
    .set({ status: "expired", decidedAt: new Date(now) })
    .where(
      and(
        eq(schema.spotOffers.raidId, raidId),
        eq(schema.spotOffers.status, "open"),
        or(
          eq(schema.spotOffers.characterId, filled.characterId),
          and(
            eq(schema.spotOffers.kind, "replacement"),
            inArray(schema.spotOffers.role, filled.roles)
          )
        )
      )
    );
}
