import type { IBossRequest, IRaidInfo } from "@/lib/raid/Raid.types";
import { shortDate } from "@/lib/time/dates";

import {
  PLAYERS_COPY,
  SPOTS_SHARE_FOR_SHORT
} from "@/features/lead/components/Organize/Organize.constants";
import type {
  IRichPart,
  IShortage,
  IWaiting
} from "@/features/lead/components/Organize/Organize.types";
import {
  boldPart,
  joinNames,
  plainPart
} from "@/features/lead/components/Organize/Organize.utils";

export function openRequestCount(requests: IBossRequest[] | undefined): number {
  return (requests ?? []).filter((request) => request.status === "open").length;
}

export function spotsText(signed: number, size: number): string {
  if (signed <= size) {
    return `${String(signed)} of ${String(size)} spots filled`;
  }

  return `${String(signed)} signed up for ${String(size)} spots`;
}

/** Who is usually free and has not answered, in the sign-up line. */
export function waitingText(waiting: IWaiting): string {
  if (waiting.count === 0) {
    return ".";
  }

  const askedToday = waiting.askable === 0 ? ` ${PLAYERS_COPY.askedToday}` : "";

  return `. Usually free, no answer yet: ${joinNames(waiting.names)}.${askedToday}`;
}

export function requestsWaitText(asks: number): string {
  if (asks === 0) {
    return "";
  }

  const word = asks === 1 ? "request waits" : "requests wait";

  return ` ${String(asks)} boss ${word} for you.`;
}

/** The shortage summary, once the sign-ups are close to full. */
export function shortageText(
  short: IShortage | null,
  signed: number,
  size: number,
  started: boolean
): string {
  if (short === null || started) {
    return "";
  }

  if (signed < size * SPOTS_SHARE_FOR_SHORT) {
    return "";
  }

  const { summary } = short;

  return ` ${summary.charAt(0).toUpperCase()}${summary.slice(1)}.`;
}

/** A critical shortage: either it is going ahead, or a leader must decide by a time. */
export function criticalText(
  short: IShortage | null,
  started: boolean
): string {
  if (short === null || started || short.level !== "critical") {
    return "";
  }

  if (short.proceeding) {
    return PLAYERS_COPY.tooFewRaid;
  }

  if (short.decideBy === null) {
    return "";
  }

  const { date, time } = short.decideBy;

  return ` Too few for a full raid: go ahead or cancel by ${shortDate(date)}, ${time}, or the players are released.`;
}

export function unreachableText(unreachable: string[]): string {
  if (unreachable.length === 0) {
    return "";
  }

  return ` ${PLAYERS_COPY.cannotReach} ${joinNames(unreachable)} ${PLAYERS_COPY.onDiscord}`;
}

export function signupState(
  raid: IRaidInfo,
  signed: number,
  waiting: IWaiting,
  asks: number,
  started: boolean
): IRichPart[] {
  return [
    boldPart(spotsText(signed, raid.size)),
    plainPart(waitingText(waiting)),
    plainPart(requestsWaitText(asks)),
    plainPart(shortageText(raid.shortage, signed, raid.size, started)),
    plainPart(criticalText(raid.shortage, started)),
    plainPart(unreachableText(waiting.unreachable))
  ];
}

/** The quiet line under the sign-up title. Nothing once the raid has started. */
export function signupHow(raid: IRaidInfo, started: boolean): string | null {
  if (started) {
    return null;
  }

  if (raid.settled) {
    return PLAYERS_COPY.howSettled;
  }

  if (raid.settles !== null) {
    const { date, time } = raid.settles;

    return `Only a pressed yes counts. Until ${shortDate(date)}, ${time} the line-up rebuilds with every answer; then it settles and everyone hears their place.`;
  }

  return PLAYERS_COPY.howNeedsYes;
}

export function nudgeLabel(waiting: IWaiting): string {
  if (waiting.count === 1) {
    return `Ask ${waiting.names[0] ?? ""}`;
  }

  if (waiting.askable === waiting.count) {
    return `Ask these ${String(waiting.count)}`;
  }

  return `Ask the ${String(waiting.askable)} not asked today`;
}

export function nudgeToast(asked: number): string {
  if (asked === 0) {
    return PLAYERS_COPY.nudgeNobody;
  }

  if (asked === 1) {
    return PLAYERS_COPY.nudgeOne;
  }

  return `Asked ${String(asked)} players again on Discord.`;
}

export function lineUpLabel(asks: number): string {
  if (asks === 0) {
    return PLAYERS_COPY.arrange;
  }

  const word = asks === 1 ? "request" : "requests";

  return `Line-up · ${String(asks)} ${word}`;
}
