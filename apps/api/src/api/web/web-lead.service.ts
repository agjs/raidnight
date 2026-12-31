import {
  answeredCount,
  askedLately,
  unansweredFor,
  unreachableFor,
} from "./web-lead-reach.service";
import { candidatesOf as countCandidates } from "./web-lead-candidates.service";
import { queueMessages } from "../../queues/notify";
import { prioritiesOf } from "../lead";
import { raidById, raidDetail, type RaidRow } from "../raids";
import {
  AVAILABLE_FACTORS,
  availableWeights,
} from "../../lib/priorities/priorities";
import { ApiErrors } from "../../lib/errors";
import { type Member } from "../../middleware/viewer.types";

// How many players have not answered for this raid, so the leader sees the number before nudging.
export async function unansweredOf(viewer: Member, raidId: string) {
  const raid = await raidById(raidId, viewer);
  const waiting = await unansweredFor(raid);
  const likely = waiting.filter((player) => player.free);
  const asked = await askedLately(raid.id);
  const answered = await answeredCount(viewer.communityId, raid.id);
  const reach = await unreachableFor(raid);

  return {
    count: likely.length,
    others: waiting.length - likely.length,
    names: likely.map((player) => player.name),
    pool: waiting.length + answered,
    // those who can be asked now: nobody is asked twice within a day
    askable: likely.filter((player) => !asked.has(player.userId)).length,
    unreachable: reach.names,
    players: reach.players,
  };
}

function isOpenRaid(raid: RaidRow): boolean {
  return raid.status === "proposed" || raid.status === "confirmed";
}

// Asks the players who have not answered, and whose usual hours fit, whether they can come.
export async function nudgeRaid(viewer: Member, raidId: string) {
  const raid = await raidById(raidId, viewer);

  if (!isOpenRaid(raid)) {
    throw ApiErrors.conflict("this raid is over");
  }

  const { def } = await raidDetail(raid);
  // only the players whose usual hours fit and who have not answered, and nobody twice within a day
  const asked = await askedLately(raid.id);
  const waiting = await unansweredFor(raid);
  const userIds = waiting
    .filter((player) => player.free && !asked.has(player.userId))
    .map((player) => player.userId);

  // the ask is the raid's card again, with its buttons: the new one replaces the old one
  await queueMessages(
    userIds.map((userId) => ({
      userId,
      kind: raid.status === "confirmed" ? "raid-confirmed" : "raid-proposed",
      raidId: raid.id,
      text: `${def.name} fits your availability. Can you come?`,
    }))
  );

  return { queued: userIds.length };
}

export async function priorityOf(viewer: Member, raidId: string) {
  const raid = await raidById(raidId, viewer);
  const { weights, minimums } = prioritiesOf(raid);

  return {
    factors: AVAILABLE_FACTORS.map((factor) => ({
      key: factor.key,
      label: factor.label,
      about: factor.about,
    })),
    weights: availableWeights(weights),
    minimums,
    presetSlug: raid.presetSlug ?? (raid.priorities ? null : "balanced"),
    defaultSlug: viewer.defaultPresetSlug ?? "balanced",
  };
}

// The players who would count in the raid, each with the factor values the leader sees for them.
export async function candidatesOf(viewer: Member, raidId: string) {
  const raid = await raidById(raidId, viewer);

  return countCandidates(viewer.communityId, raid);
}
