import { classNames } from "@/lib/classnames/classNames";
import { ROLE_NAME } from "@/lib/game/specs";
import type { IRaidPlan, IRosterPlayer } from "@/lib/raid/Raid.types";
import { shortDate } from "@/lib/time/dates";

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
    return `You sit out ${String(sits.length)} of ${String(plan.bosses.length)} bosses`;
  }

  const back = returnBossOf(you, plan.bosses);
  const suffix = back === null || back === "" ? "" : `, back on ${back}`;

  return `You sit out ${sits.join(" and ")}${suffix}`;
}

function signedCountOf(plan: IRaidPlan): number {
  return plan.players.length + plan.bench.length;
}

function timeSeals(plan: IRaidPlan): IRaidSeal[] {
  const isConfirmed = plan.raid.status === "confirmed";
  const signed = signedCountOf(plan);
  const { size } = plan.raid;

  return [
    {
      key: "time",
      className: classNames(isConfirmed && "g"),
      text: isConfirmed ? COPY.timeConfirmed : COPY.waitingForTime
    },
    {
      key: "spots",
      className: classNames(signed >= size && "g"),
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

  if (shortage) {
    seals.push({
      key: "shortage",
      className: classNames(shortage.level === "critical" && "r"),
      text: shortage.summary.charAt(0).toUpperCase() + shortage.summary.slice(1)
    });
  }

  return seals;
}

function ownSeals(props: IRaidSealsProps): IRaidSeal[] {
  const { plan, played, standing } = props;
  const night = nightOf(props);
  const seals: IRaidSeal[] = [];

  if (night !== null) {
    seals.push({ key: "night", className: "g", text: night });
  } else if (standing === "in") {
    seals.push({ key: "signed", className: "g", text: COPY.signedUp });
  }

  if (standing === "ask" && !played) {
    seals.push({
      key: "ask",
      className: undefined,
      text: plan.yourStanding === "free" ? COPY.usualHours : COPY.otherHours
    });
  }

  if (standing === "out") {
    seals.push({ key: "out", className: undefined, text: COPY.cantMakeIt });
  }

  return seals;
}

export function sealsOf(props: IRaidSealsProps): IRaidSeal[] {
  return [
    ...timeSeals(props.plan),
    ...lineUpSeals(props.plan, props.played),
    ...ownSeals(props)
  ];
}
