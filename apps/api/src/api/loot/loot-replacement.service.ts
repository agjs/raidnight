import { and, eq, inArray } from "drizzle-orm";
import { leadersOf } from "../communities";
import { prioritiesOf } from "../lead";
import {
  characterRows,
  factsFor,
  gearBlockedIdsOf,
  getSetting,
  planRows,
  raidDetail,
  signupsFor,
  type ICharacterRow,
  type RaidRow,
} from "../raids";
import { openOffer } from "./loot-drop.service";
import { buildDropRecord, isDropRecord } from "./loot-drop.utils";
import { type IDropRecord } from "./loot-drop.types";
import { recordDecision } from "./loot-decisions.service";
import {
  buildCandidates,
  type ICandidateAnswer,
} from "./loot-candidates.utils";
import { parseRole } from "./loot-offers.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireValue } from "../../lib/collections/require";
import { TIER_LABEL } from "../../lib/replacement/replacement.constants";
import {
  heldRole,
  orderCandidates,
  roleInGroup,
  rolesLike,
  timingFor,
} from "../../lib/replacement/replacement";
import { groupOf } from "../../lib/roles/roles";
import { type Role } from "../../lib/roles/roles.types";
import { isLateCancel } from "../../lib/standing/standing";
import { HOUR_MS } from "../../lib/time/time.constants";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";

/*
 * Starts the replacement for a player who left a raid they were rostered for: they dropped out, or a leader took
 * them out (`removedBy` is then the leader's name, and the record says it was not the player's doing).
 */
export async function startReplacement(
  raid: RaidRow,
  dropped: ICharacterRow,
  now: number = nowMs(),
  removedBy: string | null = null
): Promise<{ offered: number } | null> {
  if (raid.status === "done" || raid.startsAt.getTime() <= now) {
    return null;
  }

  if (!(await isPlayingOnRoster(raid.id, dropped.id))) {
    return null;
  }

  const { def, bosses } = await raidDetail(raid);
  const chars = await characterRows(raid.communityId);
  const signups = await signupsFor(raid, chars);
  const roster = await rosterOf(raid.id);
  const openRole = await heldRoleOf(raid.id, bosses, dropped);
  const { weights, minimums } = prioritiesOf(raid);
  const facts = await factsFor(raid.communityId, chars, now);
  const byId = new Map(chars.map((character) => [character.id, character]));

  // Nobody is moved to another role by the system without being asked: the open place is the one that was left.
  const ordered = orderCandidates(
    buildCandidates(chars, {
      droppedId: dropped.id,
      openGroup: groupOf(openRole),
      playingIds: new Set(
        roster
          .filter((entry) => !entry.benched && entry.characterId !== dropped.id)
          .map((entry) => entry.characterId)
      ),
      benchedIds: new Set(
        roster
          .filter((entry) => entry.benched)
          .map((entry) => entry.characterId)
      ),
      answers: answersById(signups),
      facts,
      weights,
      minimums,
      gearBlockedIds: await gearBlockedIdsOf(
        raid,
        chars,
        new Set(
          signups
            .filter((signup) => signup.answer === "in")
            .map((signup) => signup.character.id)
        )
      ),
    })
  );

  const timing = timingFor(
    (raid.startsAt.getTime() - now) / HOUR_MS,
    await getSetting<number>(raid.communityId, "replacementOfferWaitHours", 4),
    await getSetting<number>(
      raid.communityId,
      "replacementOfferWaitMinutes",
      20
    )
  );
  const cutoff = await getSetting<number>(
    raid.communityId,
    "lateCancelHours",
    12
  );
  const late = isLateCancel(now, raid.startsAt.getTime(), cutoff);
  const name = def.name;
  const record = buildDropRecord({
    droppedName: dropped.firstName,
    raidName: name,
    late,
    removedBy,
    cutoffHours: cutoff,
    openRole,
    timing,
    candidates: ordered,
  });

  await db().transaction(async (tx) => {
    await tx
      .delete(schema.raidRoster)
      .where(
        and(
          eq(schema.raidRoster.raidId, raid.id),
          eq(schema.raidRoster.characterId, dropped.id)
        )
      );
    await tx
      .delete(schema.planEntries)
      .where(
        and(
          eq(schema.planEntries.raidId, raid.id),
          eq(schema.planEntries.characterId, dropped.id)
        )
      );
    await tx.insert(schema.decisions).values({
      raidId: raid.id,
      kind: "drop",
      subjectCharacterId: dropped.id,
      record: { ...record },
    });
  });

  if (ordered.length === 0) {
    await tellLeadersNobodyFound(raid, name, openRole);

    return { offered: 0 };
  }

  const first = ordered.slice(0, timing.count);

  for (const [index, candidate] of first.entries()) {
    const who = requireValue(
      byId.get(candidate.id),
      `the character ${candidate.name}`
    );

    const offered = offeredRole(who, openRole);

    await openOffer(raid, who, offered, timing.minutes, now);
    await recordDecision({
      raidId: raid.id,
      kind: "drop-offer",
      subjectCharacterId: candidate.id,
      record: {
        title: `Offered the spot as ${offered}`,
        rules: [
          `${TIER_LABEL[candidate.tier]}, ranked ${index + 1} of ${ordered.length}`,
        ],
      },
    });
  }

  return { offered: first.length };
}

// After an offer closes unanswered or passed: the next candidate, or the leaders when nobody is left.
export async function advanceReplacement(
  raidId: string,
  role: Role,
  now: number = nowMs()
): Promise<void> {
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  if (!raid || raid.startsAt.getTime() <= now) {
    return;
  }

  const openOfferIds = await selectOpenReplacementIds(raidId, role);

  if (openOfferIds.length > 0) {
    return;
  }

  const latestDrop = await latestDropRecord(raidId, role);

  if (!latestDrop) {
    return;
  }

  const chars = await characterRows(raid.communityId);
  const byId = new Map(chars.map((character) => [character.id, character]));
  const signups = await signupsFor(raid, chars);
  const answerOf = new Map(
    signups.map((signup) => [signup.character.id, signup.answer])
  );
  const offeredIds = await replacementOfferedCharacterIds(raidId, role);
  const rosteredIds = await playingRosterIds(raidId);
  const next = latestDrop.candidates.find(
    (candidate) =>
      !offeredIds.has(candidate.id) &&
      !rosteredIds.has(candidate.id) &&
      answerOf.get(candidate.id) !== "out" &&
      byId.has(candidate.id)
  );

  if (!next) {
    const { def } = await raidDetail(raid);

    await tellLeadersNobodyFound(raid, def.name, latestDrop.role);
    await recordDecision({
      raidId,
      kind: "drop-none",
      record: {
        title: "Nobody took the spot",
        rules: [
          `Every candidate for the ${latestDrop.role} spot was offered or skipped`,
        ],
      },
    });

    return;
  }

  const who = requireValue(byId.get(next.id), `the character ${next.name}`);
  const offered = offeredRole(who, latestDrop.role);

  // the skip is part of the record: the player was passed over, with the reason
  await recordDecision({
    raidId,
    kind: "drop-offer",
    subjectCharacterId: next.id,
    record: {
      title: `Offered the spot as ${offered}`,
      rules: [
        `${next.reason}, ranked ${latestDrop.candidates.indexOf(next) + 1} of ${latestDrop.candidates.length}`,
      ],
    },
  });
  await openOffer(raid, who, offered, latestDrop.timing.minutes, now);
}

export async function openIds(
  raidId: string,
  role: Role,
  except: string
): Promise<string[]> {
  const ids = await selectOpenReplacementIds(raidId, role);

  return ids.filter((id) => id !== except);
}

// The job that runs when an offer's time is up: close it, then offer the next candidate.
export async function offerCheck(
  offerId: string,
  now: number = nowMs()
): Promise<void> {
  const [offer] = await db()
    .select()
    .from(schema.spotOffers)
    .where(eq(schema.spotOffers.id, offerId));

  if (offer?.status !== "open" || offer.kind !== "replacement") {
    return;
  }

  if (offer.expiresAt.getTime() > now) {
    return;
  }

  await db()
    .update(schema.spotOffers)
    .set({ status: "expired", decidedAt: new Date(now) })
    .where(eq(schema.spotOffers.id, offerId));
  await advanceReplacement(
    offer.raidId,
    requireValue(parseRole(offer.role), `the role of offer ${offerId}`),
    now
  );
}

/*
 * The role the leaver held in the line-up the raid shows (the planner's plan with the leaders' moves on it), not
 * the main role on their character: a leader may have placed them in any role their class plays.
 */
async function heldRoleOf(
  raidId: string,
  bosses: { id: number }[],
  dropped: ICharacterRow
): Promise<Role> {
  const rows = await planRows(raidId);
  const slotOn = new Map(
    rows
      .filter((row) => row.characterId === dropped.id)
      .map((row) => [row.bossId, row.role])
  );

  return heldRole(
    bosses.map((boss) => slotOn.get(boss.id) ?? "out"),
    dropped.mainRole
  );
}

// A candidate is offered the open place in the role they play in its group: a Rogue is never offered "ranged".
function offeredRole(candidate: ICharacterRow, openRole: Role): Role {
  return roleInGroup(candidate, groupOf(openRole)) ?? openRole;
}

async function isPlayingOnRoster(
  raidId: string,
  characterId: string
): Promise<boolean> {
  const [rostered] = await db()
    .select()
    .from(schema.raidRoster)
    .where(
      and(
        eq(schema.raidRoster.raidId, raidId),
        eq(schema.raidRoster.characterId, characterId)
      )
    );

  return rostered !== undefined && !rostered.benched;
}

async function rosterOf(raidId: string) {
  return db()
    .select()
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raidId));
}

async function playingRosterIds(raidId: string): Promise<Set<string>> {
  const rows = await db()
    .select({ id: schema.raidRoster.characterId })
    .from(schema.raidRoster)
    .where(
      and(
        eq(schema.raidRoster.raidId, raidId),
        eq(schema.raidRoster.benched, false)
      )
    );

  return new Set(rows.map((row) => row.id));
}

async function replacementOfferedCharacterIds(
  raidId: string,
  role: Role
): Promise<Set<string>> {
  const rows = await db()
    .select({ id: schema.spotOffers.characterId })
    .from(schema.spotOffers)
    .where(
      and(
        eq(schema.spotOffers.raidId, raidId),
        eq(schema.spotOffers.kind, "replacement"),
        inArray(schema.spotOffers.role, rolesLike(role))
      )
    );

  return new Set(rows.map((row) => row.id));
}

async function selectOpenReplacementIds(
  raidId: string,
  role: Role
): Promise<string[]> {
  const rows = await db()
    .select({ id: schema.spotOffers.id })
    .from(schema.spotOffers)
    .where(
      and(
        eq(schema.spotOffers.raidId, raidId),
        eq(schema.spotOffers.kind, "replacement"),
        inArray(schema.spotOffers.role, rolesLike(role)),
        eq(schema.spotOffers.status, "open")
      )
    );

  return rows.map((row) => row.id);
}

// The newest drop record for this role's group: the candidates it ranked are the ones the next offer comes from.
async function latestDropRecord(
  raidId: string,
  role: Role
): Promise<IDropRecord | undefined> {
  const rows = await db()
    .select()
    .from(schema.decisions)
    .where(
      and(
        eq(schema.decisions.raidId, raidId),
        eq(schema.decisions.kind, "drop")
      )
    )
    .orderBy(schema.decisions.createdAt);

  return rows
    .flatMap((row) => (isDropRecord(row.record) ? [row.record] : []))
    .findLast((record) => groupOf(record.role) === groupOf(role));
}

function answersById(
  signups: Awaited<ReturnType<typeof signupsFor>>
): Map<string, ICandidateAnswer> {
  return new Map(
    signups.map((signup): [string, ICandidateAnswer] => [
      signup.character.id,
      { answer: signup.answer, free: signup.free },
    ])
  );
}

async function tellLeadersNobodyFound(
  raid: RaidRow,
  name: string,
  role: Role
): Promise<void> {
  const leaders = await leadersOf(raid.communityId);

  await queueMessages(
    leaders.map((leader) => ({
      userId: leader.id,
      kind: "replacement-none",
      raidId: raid.id,
      text: `Nobody took the ${role} spot in ${name}. Run one short, change the line-up, or call it.`,
    }))
  );
}
