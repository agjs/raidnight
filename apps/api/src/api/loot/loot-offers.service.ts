import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { and, eq, inArray, lte } from "drizzle-orm";
import { placeLate } from "../lead";
import { recordDecision } from "./loot-decisions.service";
import { type ISpotOffer } from "./loot-offers.types";
import { parseRole, offerWindowMs } from "./loot-offers.utils";
import { advanceReplacement } from "./loot-replacement.service";
import {
  getSetting,
  raidDetail,
  type ICharacterRow,
  type RaidRow,
  refreshCard,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import { lockRaidOffers } from "../../clients/postgres/locks";
import * as schema from "../../clients/postgres/schema";
import { requireFirst, requireValue } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import { rolesLike } from "../../lib/replacement/replacement";
import { type Role } from "../../lib/roles/roles.types";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";

export async function createReplacementOffer(
  raid: RaidRow,
  character: ICharacterRow,
  roleName: string,
  now: number = nowMs()
): Promise<{ id: string; expiresAt: string }> {
  // role names are matched without case, so the stored role is always one of the planner's roles
  const role = requireValue(
    parseRole(roleName.toLowerCase()),
    `a planner role, not ${roleName}`
  );

  // "a few hours" to answer when the raid is over a day away (design.md); spotOfferWaitHours is for planned spots
  const hours = await getSetting<number>(
    raid.communityId,
    "replacementOfferWaitHours",
    4
  );
  const minutes = await getSetting<number>(
    raid.communityId,
    "replacementOfferWaitMinutes",
    20
  );
  const expiresAt = new Date(
    now + offerWindowMs(raid.startsAt.getTime(), now, hours, minutes)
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

  await queueMessages([
    {
      userId: character.userId,
      kind: "replacement-offer",
      raidId: raid.id,
      payload: { offerId: row.id },
      text: "A spot opened in a raid. Tap to take it or pass.",
    },
  ]);

  void auditLogService.record({
    userId: null,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.LOOT_REPLACEMENT_OFFERED,
    resource: `raid:${raid.id}`,
    metadata: { role, offerId: row.id },
  });

  return { id: row.id, expiresAt: expiresAt.toISOString() };
}

// Accept or pass. Only the player the offer is for can answer, and only while it is open.
export async function decideOffer(
  offerId: string,
  userId: string,
  take: boolean,
  now: number = nowMs()
): Promise<{ status: "accepted" | "passed" }> {
  const offer = await openOfferOwnedBy(offerId, userId, now);
  const raid = requireFirst(
    await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, offer.raidId)),
    "the raid of an offer"
  );

  if (raid.startsAt.getTime() <= now) {
    throw ApiErrors.conflict("the raid has started");
  }

  const status = take ? "accepted" : "passed";
  const role = requireValue(parseRole(offer.role), "the role of an offer");

  await claimOffer(offer, role, userId, take, status, now);

  if (offer.kind === "replacement" && !take) {
    await advanceReplacement(offer.raidId, role, now);
  }

  if (take) {
    await takeOfferedSpot(raid, offer, role, userId);
  }

  return { status };
}

/*
 * Closes offers whose time has run out. Returns the closed offers, with their Discord message ids
 * so the bot can edit the message.
 */
export async function expireOffers(
  now: number = nowMs()
): Promise<ISpotOffer[]> {
  const due = await db()
    .select()
    .from(schema.spotOffers)
    .where(
      and(
        eq(schema.spotOffers.status, "open"),
        lte(schema.spotOffers.expiresAt, new Date(now))
      )
    );

  if (due.length === 0) {
    return [];
  }

  await db()
    .update(schema.spotOffers)
    .set({ status: "expired", decidedAt: new Date(now) })
    .where(
      inArray(
        schema.spotOffers.id,
        due.map((offer) => offer.id)
      )
    );

  return due;
}

// The offer, if it is open and belongs to this user. An offer whose time has run out is closed on the way.
async function openOfferOwnedBy(
  offerId: string,
  userId: string,
  now: number
): Promise<ISpotOffer> {
  const [offer] = await db()
    .select()
    .from(schema.spotOffers)
    .where(eq(schema.spotOffers.id, offerId));

  if (!offer) {
    throw ApiErrors.notFound("no such offer");
  }

  const [owner] = await db()
    .select({ userId: schema.characters.userId })
    .from(schema.characters)
    .where(eq(schema.characters.id, offer.characterId));

  if (!owner || owner.userId !== userId) {
    throw ApiErrors.forbidden("this offer is for someone else");
  }

  if (offer.status !== "open") {
    throw ApiErrors.conflict(`this offer is ${offer.status}`);
  }

  if (offer.expiresAt.getTime() <= now) {
    await db()
      .update(schema.spotOffers)
      .set({ status: "expired", decidedAt: new Date(now) })
      .where(eq(schema.spotOffers.id, offer.id));

    throw ApiErrors.conflict("this offer has closed");
  }

  return offer;
}

/*
 * One lock per raid for the claim: two players taking the same opening at once are handled one after the
 * other, and the second finds the offer closed.
 */
async function claimOffer(
  offer: ISpotOffer,
  role: Role,
  userId: string,
  take: boolean,
  status: "accepted" | "passed",
  now: number
): Promise<void> {
  await db().transaction(async (tx) => {
    await lockRaidOffers(tx, offer.raidId);
    const claimed = await tx
      .update(schema.spotOffers)
      .set({ status, decidedAt: new Date(now) })
      .where(
        and(
          eq(schema.spotOffers.id, offer.id),
          eq(schema.spotOffers.status, "open")
        )
      )
      .returning({ id: schema.spotOffers.id });

    if (claimed.length === 0) {
      throw ApiErrors.conflict("this offer has closed");
    }

    if (offer.kind === "replacement" && take) {
      await tx
        .update(schema.spotOffers)
        .set({ status: "expired", decidedAt: new Date(now) })
        .where(
          and(
            eq(schema.spotOffers.raidId, offer.raidId),
            eq(schema.spotOffers.kind, "replacement"),
            inArray(schema.spotOffers.role, rolesLike(role)),
            eq(schema.spotOffers.status, "open")
          )
        );
    }

    // taking an offered place is a pressed yes: without it the line-up would not count the player
    if (take) {
      await tx
        .insert(schema.raidAnswers)
        .values({
          raidId: offer.raidId,
          userId,
          characterId: offer.characterId,
          answer: "in",
          lateCancel: false,
        })
        .onConflictDoUpdate({
          target: [schema.raidAnswers.raidId, schema.raidAnswers.userId],
          set: {
            answer: "in",
            characterId: offer.characterId,
            lateCancel: false,
            answeredAt: new Date(now),
          },
        });
    }
  });
}

// After a yes: the player plays the bosses the place is open on, in the offered role; nobody else is moved.
async function takeOfferedSpot(
  raid: RaidRow,
  offer: ISpotOffer,
  role: Role,
  userId: string
): Promise<void> {
  const character = requireFirst(
    await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.id, offer.characterId)),
    "the character of an offer"
  );
  const { def } = await raidDetail(raid);

  await placeLate(raid, character, {
    role,
    reason: `${character.firstName} took the open ${role} place`,
  });
  await refreshCard(offer.raidId, userId);
  await recordDecision({
    raidId: offer.raidId,
    kind: "replacement",
    subjectCharacterId: offer.characterId,
    record: {
      title: "Took a replacement spot",
      rules: [
        `Offered ${role} in ${def.name}; the player accepted before the offer closed`,
      ],
    },
  });
}
