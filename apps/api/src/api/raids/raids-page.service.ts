import { and, eq } from "drizzle-orm";
import { holdsOf } from "../holds";
import { catchUpRoster, canReopen, missingIn, shortageFor } from "../lead";
import { characterRows, fillOf } from "./raids-availability.service";
import {
  groupCharactersOf,
  planRows,
  raidDetail,
  signupsFor,
  tentativeIn,
} from "./raids-detail.service";
import { notReadyToEnter, raidEntryOf } from "./raids-entry.service";
import { nightsOf } from "./raids-nights.service";
import { raidRecordOf } from "./raids-past.service";
import { belowBarOf, gearBarOfRaid, gearCheckFor } from "./raids-gear.service";
import { removalOf, removedFrom } from "./raids-removals.service";
import { picksOf } from "./raids-picks.service";
import {
  type ICharacterRow,
  type PlanRow,
  type RaidRow,
} from "./raids-detail.types";
import { bossViews } from "./raids-detail.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { reservesLocked } from "../../lib/reserves/reserves";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { standingOf } from "../../lib/standing/standing";
import { nowMs } from "../../lib/time/now";
import { type Member } from "../../middleware/viewer.types";

async function shortageView(raid: RaidRow) {
  const shortage = await shortageFor(raid);

  if (shortage.level === "none") {
    return null;
  }

  return {
    level: shortage.level,
    summary: shortage.summary,
  };
}

async function openRequestsOf(raidId: string) {
  return db()
    .select()
    .from(schema.bossRequests)
    .where(
      and(
        eq(schema.bossRequests.raidId, raidId),
        eq(schema.bossRequests.status, "open")
      )
    );
}

// The viewer's own place in the raid: their standing, their reserves and their seat per boss.
async function myStandingOf(
  raid: RaidRow,
  mine: ICharacterRow,
  plan: PlanRow[],
  bossPos: Map<number, number>
) {
  const [signup] = await signupsFor(raid, [mine]);
  const removal = await removalOf(raid.id, mine.userId);

  return {
    characterId: mine.id,
    standing: standingOf(signup?.answer ?? null, signup?.free ?? false),
    tentative: signup?.tentative ?? false,
    removed: removal
      ? { by: removal.by, reason: removal.reason, at: removal.at }
      : null,
    picks: await picksOf(raid.id, mine.id),
    entry: await raidEntryOf(raid.raidKey, mine.id),
    plan: Object.fromEntries(
      plan.flatMap((pick) => {
        const position = bossPos.get(pick.bossId);

        if (pick.characterId !== mine.id || position === undefined) {
          return [];
        }

        return [
          [
            position,
            {
              role: pick.role,
              party: pick.partyNumber,
              protected: pick.protected,
            },
          ] as const,
        ];
      })
    ),
  };
}

// The players a leader took out of the raid, with the reasons: for the leaders only.
async function removedForLeaders(member: Member, raid: RaidRow) {
  if (member.role !== ROLE.leader && member.role !== ROLE.admin) {
    return [];
  }

  const removed = await removedFrom(raid.id);

  return removed.map((entry) => ({
    characterId: entry.characterId,
    name: entry.name,
    cls: entry.cls,
    by: entry.by,
    reason: entry.reason,
    at: entry.at,
  }));
}

function isLeader(member: Member): boolean {
  return member.role === ROLE.leader || member.role === ROLE.admin;
}

// The raid's gear bar, the viewer's own gear against it, and for the leaders the players under it.
async function gearViewFor(
  member: Member,
  raid: RaidRow,
  chars: ICharacterRow[],
  mine: ICharacterRow | undefined
) {
  const bar = gearBarOfRaid(raid);

  if (bar === null) {
    return { bar: null, mine: null, below: [] };
  }

  const check = mine ? await gearCheckFor(raid, mine) : null;

  return {
    bar,
    mine:
      mine && check && check.verdict !== "none"
        ? {
            name: mine.firstName,
            score: check.gear.verified ? check.gear.score : null,
            itemLevel: check.gear.verified ? check.gear.itemLevel : null,
            verified: check.gear.verified,
            verdict: check.verdict,
            letIn: check.letIn,
            asked: check.turnedAway,
          }
        : null,
    below: isLeader(member) ? await belowBarOf(raid, chars) : [],
  };
}

// A leader can ask the community for players while the raid is ahead and misses some.
async function canCallFor(member: Member, raid: RaidRow): Promise<boolean> {
  if (!isLeader(member)) {
    return false;
  }

  const missing = await missingIn(raid);

  return missing.length > 0;
}

/** The raid page: the line-up, the bosses, the holds and the viewer's own standing. */
export async function raidPageFor(member: Member, raid: RaidRow) {
  const { def, bosses, allBosses, leaderName } = await raidDetail(raid);
  const chars = await characterRows(member.communityId);
  const names = new Map(
    chars.map((character) => [
      character.id,
      { name: character.firstName, cls: character.cls },
    ])
  );

  await catchUpRoster(raid);
  const plan = await planRows(raid.id);
  const views = bossViews(
    allBosses,
    plan,
    names,
    await groupCharactersOf([...new Set(plan.map((row) => row.characterId))]),
    raid.bossesDown
  );
  const nights = await nightsOf(raid, allBosses);
  const requests = await openRequestsOf(raid.id);
  const bossPos = new Map(
    bosses.map((bisEntry) => [bisEntry.id, bisEntry.position])
  );
  const mine = chars.find((character) => character.userId === member.id);

  return {
    raid: {
      id: raid.id,
      key: raid.raidKey,
      name: def.name,
      size: def.size,
      startsAt: raid.startsAt.toISOString(),
      lengthHours: raid.lengthHours,
      lengthKnown: raid.lengthKnown,
      status: raid.status,
      leader: leaderName,
      reserveLimit: raid.reserveLimit,
      reservePerItem: raid.reservePerItem,
      // the line-up is provisional until it settles: by itself a day before the start, or earlier by a leader
      settledAt: raid.settledAt ? raid.settledAt.toISOString() : null,
      canReopen: canReopen(raid),
      // open places, once the line-up is settled: shown to everyone, and the leaders are told when critical
      shortage:
        raid.settledAt && raid.status === "confirmed"
          ? await shortageView(raid)
          : null,
      canCall: await canCallFor(member, raid),
      reservesLocked: reservesLocked({
        override: raid.reservesLock,
        startsAt: raid.startsAt.getTime(),
        now: nowMs(),
      }),
      reservesLockOverride: raid.reservesLock,
      fill: await fillOf(raid, chars, def.size),
      // a raid too long for one evening is played over several: which night this is, and the ones around it
      night: {
        ...nights,
        canContinue: nights.canContinue && isLeader(member),
      },
    },
    bosses: views,
    holds: await holdsOf(raid.id),
    requests: requests.map((request) => ({
      id: request.id,
      bossPosition: bossPos.get(request.bossId),
      from: names.get(request.characterId)?.name ?? "",
      replaces:
        request.replacesCharacterId !== null
          ? (names.get(request.replacesCharacterId)?.name ?? null)
          : null,
      status: request.status,
    })),
    me: mine ? await myStandingOf(raid, mine, plan, bossPos) : null,
    removed: await removedForLeaders(member, raid),
    tentative: await tentativeIn(raid.id),
    gear: await gearViewFor(member, raid, chars, mine),
    // the signed-up players who cannot enter yet; empty for everyone who does not lead
    entryWaiting: isLeader(member) ? await notReadyToEnter(raid, chars) : [],
    // once the raid is over: how many played and what happened to the viewer
    record: await raidRecordOf(raid, member),
  };
}
