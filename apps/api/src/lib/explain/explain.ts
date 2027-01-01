import { GROUP_WORD } from "./explain.constants";
import {
  type IExplanation,
  type IStoredCandidate,
  type IStoredFactors,
  type IStoredRoster,
} from "./explain.types";
import { byId } from "../ids/ids";
import { AVAILABLE_FACTORS } from "../priorities/priorities";
import { signedSentence } from "../roster/roster";
import { isNameable } from "../words/words";
import { type IRosterRecord, type ISitRecord } from "../roster/roster.types";

interface IExplainContext {
  rec: IStoredRoster;
  subjectId: string;
  raidName: string;
  me: IStoredCandidate;
  sits: number;
  bossCount: number;
  summary: string;
  scoreText: string;
  factors: IStoredFactors;
}

interface IOutcomeText {
  title: string;
  paragraphs: string[];
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

const nameOf = (rec: IStoredRoster, id: string) => rec.names[id] ?? "a player";

// Fewer sit-outs first, then the higher score, then the lower id.
function bySitOutsThenScore(
  rec: IStoredRoster,
  left: IStoredCandidate,
  right: IStoredCandidate
): number {
  const sitsDifference = sitsOf(rec, left.id) - sitsOf(rec, right.id);

  if (sitsDifference !== 0) {
    return sitsDifference;
  }

  const scoreDifference = right.score - left.score;

  return scoreDifference === 0 ? byId(left.id, right.id) : scoreDifference;
}

function sitsOf(rec: IStoredRoster, id: string): number {
  return rec.bosses.filter((boss) => boss.sitting.includes(id)).length;
}

// Why one player sat out one boss, in words.
export function sitReason(sit: ISitRecord): string {
  const group = GROUP_WORD[sit.group];

  return sit.rule === "quota"
    ? `there were more ${group} than places, and it was your turn: you had ${plural(sit.quotaLeft, "sit-out", "sit-outs")} left to take, the most among them.`
    : `there were more ${group} than places and everyone left was protected for this boss, so protection was set aside: you had the most sit-outs left to take (${sit.quotaLeft}).`;
}

// The title shown in lists of decisions about a player.
export function rosterTitle(
  rec: IStoredRoster,
  subjectId: string,
  raidName: string
): string | null {
  const explained = explainRoster(rec, subjectId, raidName);

  return explained?.title ?? null;
}

function explainOut(context: IExplainContext): IOutcomeText {
  return {
    title: `Not counted in ${context.raidName}`,
    paragraphs: [
      `You were not in ${context.raidName}: a leader pinned you out for this raid, so the roster did not take you into account.`,
    ],
  };
}

// Lowest score first; equal scores keep the lower id first.
function byLowestScore(
  left: IStoredCandidate,
  right: IStoredCandidate
): number {
  const scoreDifference = left.score - right.score;

  return scoreDifference === 0 ? byId(left.id, right.id) : scoreDifference;
}

function explainBenched(context: IExplainContext): IOutcomeText {
  const { rec, raidName, summary, scoreText } = context;
  const lowest = rec.candidates
    .filter((candidate) => candidate.outcome === "in")
    .sort(byLowestScore)
    .at(0);
  const lowestText =
    lowest === undefined
      ? "not recorded"
      : `${lowest.score.toFixed(2)}, held by ${nameOf(rec, lowest.id)}`;

  return {
    title: `Benched for ${raidName}`,
    paragraphs: [
      `You were benched for ${raidName}. ${summary}. Up to ${rec.capacity} may play (${rec.overflowPct}% over the size of ${rec.size}), so the lowest scores were benched.`,
      `Your score was ${scoreText}. The lowest score that played was ${lowestText}.`,
    ],
  };
}

// Why a player sat out several bosses for the same reason, in one line.
function sitReasonCounted(sit: ISitRecord, count: number): string {
  const group = GROUP_WORD[sit.group];

  return sit.rule === "quota"
    ? `${count} bosses: there were more ${group} than places, and it was your turn each time.`
    : `${count} bosses: there were more ${group} than places and everyone left was protected, so protection was set aside each time.`;
}

/*
 * The reasons for a player's sit-outs, from what the planner kept. Up to three sit-outs get a line each, with
 * the boss; more are counted by reason, so a player who sat five bosses for one reason reads one line.
 */
function sitReasonParagraphs(context: IExplainContext): string[] {
  const { rec, subjectId } = context;
  const sat = rec.bosses.flatMap((boss) => {
    const sit = boss.sits?.find((entry) => entry.id === subjectId);

    return sit === undefined ? [] : [{ boss: boss.name, sit }];
  });

  if (isNameable(sat)) {
    return sat.map((entry) => `${entry.boss}: ${sitReason(entry.sit)}`);
  }

  const reasonOf = (sit: ISitRecord) => `${sit.rule}:${sit.group}`;

  return [...new Set(sat.map((entry) => reasonOf(entry.sit)))].flatMap(
    (reason) => {
      const same = sat.filter((entry) => reasonOf(entry.sit) === reason);
      const [first] = same;

      if (first === undefined) {
        return [];
      }

      return [
        same.length === 1
          ? `${first.boss}: ${sitReason(first.sit)}`
          : sitReasonCounted(first.sit, same.length),
      ];
    }
  );
}

function sitOutParagraphs(context: IExplainContext): string[] {
  const { rec, subjectId, sits, bossCount } = context;

  if (sits === 0) {
    return ["Nobody needed you to sit out, so you played every boss."];
  }

  return [
    `You sat out ${plural(sits, "boss", "bosses")} of ${bossCount}. Sit-outs are spread by quota, and lower scores get more: your quota was ${rec.quotas[subjectId] ?? 0}.`,
    ...sitReasonParagraphs(context),
  ];
}

// Up to two players who sat out fewer times than the subject, with the numbers that show it.
function fewerSitOutsParagraph(context: IExplainContext): string[] {
  const { rec, subjectId, sits, bossCount } = context;
  const others = rec.candidates
    .filter(
      (candidate) =>
        candidate.id !== subjectId &&
        candidate.outcome === "in" &&
        sitsOf(rec, candidate.id) < sits
    )
    .sort((left, right) => bySitOutsThenScore(rec, left, right))
    .slice(0, 2);

  if (others.length === 0) {
    return [];
  }

  const list = others.map((candidate) => {
    const factors = rec.factors[candidate.id];
    const attendance = factors
      ? `, attended ${factors.attended} of ${factors.of}`
      : "";

    return `${nameOf(rec, candidate.id)} (sat out ${sitsOf(rec, candidate.id)} of ${bossCount}${attendance})`;
  });

  return [`Fewer sit-outs went to ${list.join(" and ")}.`];
}

// What kept the player a place ahead of the others, when something did.
function placeReason({ rec, me, subjectId }: IExplainContext): string {
  if (rec.priorities.cameBefore?.includes(subjectId) === true) {
    return " You played the night before, so your place came first.";
  }

  return me.pinned === "in" ? " A leader pinned you in for this raid." : "";
}

function explainIn(context: IExplainContext): IOutcomeText {
  const { raidName, sits, bossCount, summary } = context;

  return {
    title:
      sits > 0
        ? `Sits out ${sits} of ${bossCount} bosses in ${raidName}`
        : `Plays every boss in ${raidName}`,
    paragraphs: [
      `You were in ${raidName}: ${summary}.${placeReason(context)}`,
      ...sitOutParagraphs(context),
      ...fewerSitOutsParagraph(context),
    ],
  };
}

function outcomeTextOf(context: IExplainContext): IOutcomeText {
  if (context.me.outcome === "out") {
    return explainOut(context);
  }

  if (context.me.outcome === "benched") {
    return explainBenched(context);
  }

  return explainIn(context);
}

function priorityParagraphs(
  rec: IStoredRoster,
  subjectId: string,
  factors: IStoredFactors
): string[] {
  const priorityNames = AVAILABLE_FACTORS.filter(
    (factor) => (rec.priorities.weights[factor.key] ?? 0) > 0
  ).map((factor) => factor.label.toLowerCase());
  const inForce = `Priorities in force for this raid: ${priorityNames.length === 0 ? "none" : priorityNames.join(", ")}.`;

  if (!rec.priorities.longestWaitPinned.includes(subjectId)) {
    return [inForce];
  }

  return [
    inForce,
    `The raid keeps ${plural(rec.priorities.longestWaitSpots, "spot", "spots")} for the longest wait, and you had waited: benched ${plural(factors.benched, "time", "times")} before.`,
  ];
}

export function explainRoster(
  rec: IStoredRoster,
  subjectId: string,
  raidName: string
): IExplanation | null {
  const me = rec.candidates.find((candidate) => candidate.id === subjectId);

  if (me === undefined) {
    return null;
  }

  const sits = sitsOf(rec, subjectId);
  const bossCount = rec.bosses.length;
  const factors = rec.factors[subjectId] ?? {
    benched: 0,
    attended: 0,
    of: 0,
    roleShort: false,
  };
  const scoreText = me.score.toFixed(2);
  const context: IExplainContext = {
    rec,
    subjectId,
    raidName,
    me,
    sits,
    bossCount,
    summary: signedSentence({
      size: rec.size,
      signed: rec.signed,
      playing: rec.playing,
      benched: rec.benched,
    }),
    scoreText,
    factors,
  };
  const outcome = outcomeTextOf(context);

  return {
    title: outcome.title,
    paragraphs: [
      ...outcome.paragraphs,
      ...priorityParagraphs(rec, subjectId, factors),
    ],
    numbers: [
      { label: "Score", value: scoreText },
      { label: "Sit-outs", value: `${sits} of ${bossCount}` },
      { label: "Attended", value: `${factors.attended} of ${factors.of}` },
      { label: "Times benched before", value: String(factors.benched) },
    ],
  };
}

// Builds the stored record from a roster run. Used by runRoster and the dev seed, so both write the same shape.
export function storedRosterFrom(input: {
  size: number;
  overflowPct: number;
  signed: number;
  record: IRosterRecord;
  priorities: IStoredRoster["priorities"];
  factors: IStoredRoster["factors"];
  names: Record<string, string>;
}): IStoredRoster {
  const { record } = input;
  const playing = record.candidates.filter(
    (candidate) => candidate.outcome === "in"
  ).length;
  const benched = record.candidates.filter(
    (candidate) => candidate.outcome === "benched"
  ).length;

  return {
    kind: "roster",
    size: input.size,
    capacity: record.capacity,
    overflowPct: input.overflowPct,
    signed: input.signed,
    playing,
    benched,
    rules: record.rules,
    candidates: record.candidates,
    quotas: record.quotas,
    bosses: record.bosses.map((boss) => ({
      index: boss.index,
      name: boss.name,
      sitting: boss.sitting,
      sits: boss.sits,
    })),
    priorities: input.priorities,
    factors: input.factors,
    names: input.names,
  };
}
