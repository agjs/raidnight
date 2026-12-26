import { ApiErrors } from "../errors";
import { byId } from "../ids/ids";
import { firstDifference } from "./roster-order.utils";
import { planBoss } from "./roster-bosses";
import { sitQuotas } from "./roster-quotas";
import { signedSentence } from "./roster-wording";
import {
  type IBossIn,
  type IPlayerIn,
  type IRosterInput,
  type IRosterRecord,
  type IRosterResult,
} from "./roster.types";

export { changesBetween } from "./roster-changes";
export { signedSentence } from "./roster-wording";
export { sitQuotas } from "./roster-quotas";

export function planRoster(input: IRosterInput): IRosterResult {
  const { size, overflow, players, bosses } = input;

  assertValidInput(size, players, bosses);

  const capacity = size + Math.floor(size * overflow);
  const { inRaidList, benchedList } = splitByCapacity(players, capacity);
  const inRaid = inRaidList.map((player) => player.id);
  const benched = benchedList.map((player) => player.id);
  const totalSits = bosses.reduce(
    (total, boss) => total + Math.max(0, inRaid.length - neededOf(boss)),
    0
  );
  const lowestFirst = [...inRaidList].sort((first, second) =>
    firstDifference(first.score - second.score, byId(first.id, second.id))
  );
  const quota = sitQuotas(lowestFirst, totalSits);
  const quotaLeft = new Map(quota);
  const bossPlans = bosses.map((boss, index) =>
    planBoss(index, boss, inRaidList, quotaLeft)
  );
  const record = recordFor({
    size,
    overflow,
    capacity,
    players,
    inRaidList,
    benchedList,
    inRaid,
    benched,
    quota,
    bossPlans,
  });

  return {
    inRaid,
    benched,
    quotas: Object.fromEntries(quota),
    bosses: bossPlans,
    record,
  };
}

function assertValidInput(
  size: number,
  players: IPlayerIn[],
  bosses: IBossIn[]
): void {
  if (size < 1) {
    throw ApiErrors.internal("size must be at least 1");
  }

  if (bosses.length === 0) {
    throw ApiErrors.internal("a raid needs at least one boss");
  }

  if (new Set(players.map((player) => player.id)).size !== players.length) {
    throw ApiErrors.internal("player ids must be unique");
  }

  for (const player of players) {
    assertBossesInRange(player, bosses.length);
  }
}

function assertBossesInRange(player: IPlayerIn, bossCount: number): void {
  const inRange = (index: number) => index >= 0 && index < bossCount;

  if (player.explicitProtect !== null && !inRange(player.explicitProtect)) {
    throw ApiErrors.internal(`bad protected boss for ${player.name}`);
  }

  if (!player.reservedBosses.every(inRange)) {
    throw ApiErrors.internal(`bad reserved boss for ${player.name}`);
  }
}

// Pinned-in players first, then by score; the rest fill the room left, and the lowest scores are benched.
function splitByCapacity(
  players: IPlayerIn[],
  capacity: number
): { inRaidList: IPlayerIn[]; benchedList: IPlayerIn[] } {
  const byScore = (first: IPlayerIn, second: IPlayerIn) =>
    firstDifference(second.score - first.score, byId(first.id, second.id));
  const active = players.filter((player) => player.pinned !== "out");
  const forced = active
    .filter((player) => player.pinned === "in")
    .sort(byScore);
  const rest = active.filter((player) => player.pinned !== "in").sort(byScore);
  const room = Math.max(0, capacity - forced.length);

  return {
    inRaidList: [...forced, ...rest.slice(0, room)],
    benchedList: rest.slice(room),
  };
}

function neededOf(boss: IBossIn): number {
  return boss.needs.tank + boss.needs.healer + boss.needs.damage;
}

interface IRecordInput {
  size: number;
  overflow: number;
  capacity: number;
  players: IPlayerIn[];
  inRaidList: IPlayerIn[];
  benchedList: IPlayerIn[];
  inRaid: string[];
  benched: string[];
  quota: Map<string, number>;
  bossPlans: IRosterResult["bosses"];
}

function recordFor(input: IRecordInput): IRosterRecord {
  return {
    kind: "roster",
    rules: [
      `${signedSentence({ size: input.size, signed: input.players.length, playing: input.inRaid.length, benched: input.benched.length })}; up to ${input.capacity} may play (${Math.round(input.overflow * 100)}% over)`,
      "Sit-outs are spread by quota; lower scores get more sit-outs, and nobody sits a boss they protect unless no one else can",
      "A short group takes a dual-spec player who may switch, from a group with spare players",
    ],
    capacity: input.capacity,
    candidates: [
      ...input.inRaidList.map((player) => candidateRow(player, "in")),
      ...input.benchedList.map((player) => candidateRow(player, "benched")),
    ],
    quotas: Object.fromEntries(input.quota),
    bosses: input.bossPlans.map((plan) => ({
      index: plan.index,
      name: plan.name,
      sitting: plan.sitting.map((record) => record.id),
      sits: plan.sitting,
      switches: plan.switches,
      shortages: plan.shortages,
    })),
  };
}

function candidateRow(
  player: IPlayerIn,
  outcome: "in" | "benched"
): IRosterRecord["candidates"][number] {
  return {
    id: player.id,
    name: player.name,
    score: player.score,
    main: player.main,
    pinned: player.pinned,
    outcome,
  };
}
