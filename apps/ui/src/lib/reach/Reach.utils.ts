import { namesOrMore } from "@/lib/format/Text.utils";
import {
  REACH_COPY,
  REACH_TEXT,
  REFUSED_NO_SERVER
} from "@/lib/reach/Reach.constants";
import type {
  IMyReach,
  IReachNotice,
  IUnreachable,
  IUnreachableLine,
  ReachAction,
  ReachState
} from "@/lib/reach/Reach.types";

// a state with no line (reachable, or messages switched off by the player) has no entry
const TEXT: Partial<Record<ReachState, string>> = REACH_TEXT;

/** The most players a line names one by one; the copy rule in docs/product/design.md. */
const NAMED_AT_MOST = 3;

function actionOf(reach: IMyReach): ReachAction | null {
  if (reach.reconnect !== "none") {
    return "reconnect";
  }

  return reach.state === "refused" && reach.homeServer ? "help" : null;
}

/**
 * The line for a player the bot cannot reach. Nothing for a reachable player, and nothing for one who switched the
 * messages off themselves: their Account page says so, and it was their choice.
 */
export function reachNotice(reach: IMyReach | undefined): IReachNotice | null {
  if (reach === undefined) {
    return null;
  }

  const text =
    reach.state === "refused" && !reach.homeServer
      ? REFUSED_NO_SERVER
      : TEXT[reach.state];

  return text === undefined ? null : { text, action: actionOf(reach) };
}

/**
 * The leader's line: up to three players by name, more as a count out of everyone ("5 of 31 players") with the names
 * one tap away. Null when the bot reaches everyone.
 */
export function unreachableLine(
  reach: IUnreachable | undefined
): IUnreachableLine | null {
  if (reach === undefined || reach.names.length === 0) {
    return null;
  }

  const few = reach.names.length <= NAMED_AT_MOST;

  return {
    before: REACH_COPY.cannotReach,
    who: few
      ? namesOrMore(reach.names)
      : `${String(reach.names.length)} ${REACH_COPY.of} ${String(reach.players)} ${REACH_COPY.players}`,
    names: few ? null : reach.names.join(", ")
  };
}

/**
 * Whether the site sends the player to Discord by itself now: the server says so, and this browser session has not
 * sent them before.
 */
export function shouldReconnect(
  reach: IMyReach | undefined,
  alreadySent: boolean
): boolean {
  return reach?.reconnect === "auto" && !alreadySent;
}
