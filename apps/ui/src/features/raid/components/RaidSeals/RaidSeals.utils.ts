import { classNames } from "@/lib/classnames/classNames";
import { ROLE_NAME } from "@/lib/game/specs";
import { gearInTheWay } from "@/lib/raid/Raid.gear.utils";
import { bossesToFight } from "@/lib/raid/Raid.nights.utils";
import type { IRaidPlan, IRosterPlayer } from "@/lib/raid/Raid.types";
import { shortDate } from "@/lib/time/dates";

import { overfullText } from "@/features/raid/Raid.overfull.utils";
import { COPY } from "@/features/raid/components/RaidSeals/RaidSeals.constants";
import type {
  IRaidSeal,
  IRaidSealsProps
} from "@/features/raid/components/RaidSeals/RaidSeals.types";

/** Where the player comes back in: the first boss they play after their last sit-out. */
function returnBossOf(
  player: IRosterPlayer,
  bosses: IRaidPlan["bosses"]
): string | null {
  const lastSit = player.slots.lastIndexOf("out");

  return lastSit < 0 ? null : (bosses[lastSit + 1]?.name ?? null);
}

/** The player's own night in one line: what they play, and which bosses they sit out, before touching a boss. */
export function nightOf({
  plan,
  characterName,
  standing
}: IRaidSealsProps): string | null {
  if (standing !== "in") {
    return null;
  }

  if (plan.bench.some((entry) => entry.name === characterName)) {
    return COPY.standby;
  }

  const you = plan.players.find((player) => player.isYou);

  if (!you) {
    return null;
  }

  const sits = plan.bosses
    .filter((_, index) => you.slots[index] === "out")
    .map((boss) => boss.name);

  if (sits.length === 0) {
    return `You play every boss as ${ROLE_NAME[you.role].toLowerCase()}`;
  }

  if (sits.length > 2) {
    return `You sit out ${String(sits.length)} of ${String(bossesToFight(plan).length)} bosses`;
  }

  const back = returnBossOf(you, plan.bosses);
  const suffix = back === null || back === "" ? "" : `, back on ${back}`;

  return `You sit out ${sits.join(" and ")}${suffix}`;
}

function signedCountOf(plan: IRaidPlan): number {
  return plan.players.length + plan.bench.length;
}

/** Full is settled; a critical shortage is red; anything else is still open. */
function spotsTone(
  isFull: boolean,
  shortage: IRaidPlan["raid"]["shortage"]
): string | undefined {
  if (isFull) {
    return "g";
  }

  return shortage?.level === "critical" ? "r" : undefined;
}

/** Where the raid is in its life: waiting for a time, confirmed, being played, or over. */
function timeText(
  isConfirmed: boolean,
  live: boolean,
  played: boolean
): string {
  if (played) {
    return COPY.over;
  }

  if (live) {
    return COPY.live;
  }

  return isConfirmed ? COPY.timeConfirmed : COPY.waitingForTime;
}

/** The viewer's own outcome at an ended raid, when the record has one to tell. */
const MINE: Record<string, string> = {
  attended: COPY.youPlayed,
  late: COPY.youWereLate,
  no_show: COPY.youMissed,
  cancelled_in_time: COPY.youCancelled,
  benched: COPY.youBenched
};

/** What is on record once the raid is over: how many played, and what happened to the viewer. */
export function recordSeals(plan: IRaidPlan): IRaidSeal[] {
  const { record } = plan;

  if (record === null || record === undefined) {
    return [];
  }

  const mine = record.mine === null ? undefined : MINE[record.mine];

  return [
    {
      key: "played",
      className: "g",
      text:
        record.played === null
          ? `${String(record.lineUp)} in the line-up`
          : `${String(record.played)} of ${String(record.lineUp)} played`
    },
    ...(mine === undefined ? [] : [{ key: "mine", className: "g", text: mine }])
  ];
}

function timeSeals(
  plan: IRaidPlan,
  live: boolean,
  played: boolean
): IRaidSeal[] {
  const isConfirmed = plan.raid.status === "confirmed";
  const signed = signedCountOf(plan);
  const { size } = plan.raid;
  const time: IRaidSeal = {
    key: "time",
    className: classNames(isConfirmed && "g"),
    text: timeText(isConfirmed, live, played)
  };

  if (played) {
    return [time, ...recordSeals(plan)];
  }

  return [
    time,
    {
      key: "spots",
      className: spotsTone(signed >= size, plan.raid.shortage),
      text:
        signed <= size
          ? `${String(signed)} of ${String(size)} spots filled`
          : `${String(signed)} signed up for ${String(size)} spots`
    }
  ];
}

function placesText(raid: IRaidPlan["raid"]): string {
  if (raid.settled) {
    return COPY.placesFinal;
  }

  return raid.settles
    ? `Places are told ${shortDate(raid.settles.date)}, ${raid.settles.time}`
    : COPY.placesNotFinal;
}

/** The shortage the server sends when no role is short: just how many places are open. */
function isOpenPlacesCount(plan: IRaidPlan, summary: string): boolean {
  const left = plan.raid.size - signedCountOf(plan);

  return summary.startsWith(
    `${String(left)} of ${String(plan.raid.size)} place`
  );
}

function lineUpSeals(plan: IRaidPlan, played: boolean): IRaidSeal[] {
  if (played) {
    return [];
  }

  const seals: IRaidSeal[] = [];
  const { status, settled, shortage } = plan.raid;

  if (status === "confirmed" && signedCountOf(plan) > 0) {
    seals.push({
      key: "places",
      className: classNames(settled && "g"),
      text: placesText(plan.raid)
    });
  }

  const overfull = plan.raid.canSplit === true ? overfullText(plan) : null;

  // more players than places is the leader's to solve: the toolbar's split button is the way out
  if (overfull !== null) {
    seals.push({ key: "overfull", className: undefined, text: overfull });
  }

  // a shortage that only counts the open places repeats the spots line just before it, so it is left out
  if (shortage && !isOpenPlacesCount(plan, shortage.summary)) {
    seals.push({
      key: "shortage",
      className: classNames(shortage.level === "critical" && "r"),
      text: shortage.summary.charAt(0).toUpperCase() + shortage.summary.slice(1)
    });
  }

  return seals;
}

/*
 * The gear the raid asks for, shown to everyone while the raid is ahead: settled when the viewer's own gear is
 * enough or a leader let them in, open when it is not or cannot be measured.
 */
function gearSeals(plan: IRaidPlan, played: boolean): IRaidSeal[] {
  const bar = plan.gear?.bar ?? null;

  if (played || bar === null) {
    return [];
  }

  const mine = plan.gear?.mine ?? null;
  const isEnough = mine !== null && (mine.verdict === "ok" || mine.letIn);

  return [
    {
      key: "gear",
      className: classNames(isEnough && "g"),
      text: `${COPY.needs}${bar.name}${COPY.gearScore}${String(bar.score)}`
    }
  ];
}

function ownSeals(props: IRaidSealsProps): IRaidSeal[] {
  const { plan, played, live, standing } = props;
  const night = nightOf(props);
  const seals: IRaidSeal[] = [];

  if (night !== null) {
    seals.push({ key: "night", className: "g", text: night });
  } else if (standing === "in") {
    seals.push({ key: "signed", className: "g", text: COPY.signedUp });
  }

  // a player the gear bar turns away is not asked whether they can come: the header says where they stand instead
  if (standing === "ask" && !played && !live && gearInTheWay(plan) === null) {
    seals.push({
      key: "ask",
      className: undefined,
      text: plan.yourStanding === "free" ? COPY.usualHours : COPY.otherHours
    });
  }

  // out by a leader's decision is not the player's own no: the header says who removed them, under the seals
  if (standing === "out" && !plan.yourRemoval) {
    seals.push({ key: "out", className: undefined, text: COPY.cantMakeIt });
  }

  return seals;
}

export function sealsOf(props: IRaidSealsProps): IRaidSeal[] {
  // once the raid is over the record speaks: the sign-up and the night ahead have nothing left to say
  const own = props.played ? [] : ownSeals(props);

  return [
    ...timeSeals(props.plan, props.live, props.played),
    ...lineUpSeals(props.plan, props.played),
    ...gearSeals(props.plan, props.played),
    ...own
  ];
}
