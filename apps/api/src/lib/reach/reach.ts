import {
  AUTO_RECONNECT_DAYS,
  CANNOT_MESSAGE_CODES,
  CANNOT_MESSAGE_TEXT,
  JOIN_FAILURE,
  REACH,
  RECONNECT,
} from "./reach.constants";
import {
  type ILastFailure,
  type IReachFacts,
  type IReconnectFacts,
  type JoinOutcome,
  type ReachState,
  type Reconnect,
} from "./reach.types";
import { DAY_MS } from "../time/time.constants";

/*
 * The one rule for "can the bot message this player": they are in the home server (or there is none), they have
 * not switched messages off, and Discord did not refuse the latest message to them. Every screen and count that
 * says a player cannot be reached asks here.
 */

const ADDED = 201;
const ALREADY_A_MEMBER = 204;
const UNAUTHORIZED = 401;
const FORBIDDEN = 403;
const NOT_FOUND = 404;
const NO_SHARED_SERVER_CODE = 50_278;
const SERVER_LIMIT_CODE = 30_001;
const BANNED_CODE = 40_007;
const GRANT_CODES: readonly number[] = [50_025, 50_026];

/** True for a failed send that Discord refused because the bot may not message that player at all. */
export function isCannotMessage(
  code: number | null,
  text: string | null
): boolean {
  return code !== null
    ? CANNOT_MESSAGE_CODES.includes(code)
    : text !== null && CANNOT_MESSAGE_TEXT.test(text);
}

/*
 * A refusal counts only while it can still be true: with a home server, one from before the player was added to
 * it says nothing about now.
 */
function isStillRefused(
  failure: ILastFailure | null,
  joinedAt: Date | null
): boolean {
  return failure === null || !isCannotMessage(failure.code, failure.text)
    ? false
    : joinedAt === null || failure.failedAt.getTime() > joinedAt.getTime();
}

function notInServerState(joinError: string | null): ReachState {
  if (joinError === null) {
    return REACH.notJoined;
  }

  if (joinError === JOIN_FAILURE.declined) {
    return REACH.declined;
  }

  if (joinError === JOIN_FAILURE.serverLimit) {
    return REACH.serverLimit;
  }

  return joinError === JOIN_FAILURE.banned ? REACH.banned : REACH.joinFailed;
}

export function reachStateOf(facts: IReachFacts): ReachState {
  if (facts.messagesOff) {
    return REACH.messagesOff;
  }

  if (facts.homeServer && facts.joinedAt === null) {
    return notInServerState(facts.joinError);
  }

  if (
    !isStillRefused(facts.lastFailure, facts.homeServer ? facts.joinedAt : null)
  ) {
    return REACH.ok;
  }

  // refused for want of a shared server although they were added: they have left it, and signing in adds them back
  return facts.homeServer && facts.lastFailure?.code === NO_SHARED_SERVER_CODE
    ? REACH.notJoined
    : REACH.refused;
}

export function isReachable(state: ReachState): boolean {
  return state === REACH.ok;
}

const FIXED_BY_RECONNECT: readonly ReachState[] = [
  REACH.notJoined,
  REACH.declined,
  REACH.serverLimit,
  REACH.joinFailed,
];

/*
 * A player who is not in the home server is sent to Discord once by the site itself; after a try that did not
 * work it waits some days, and after a "no" it never goes by itself again. The player can always go themselves.
 */
export function reconnectOf(
  state: ReachState,
  facts: IReconnectFacts
): Reconnect {
  if (!facts.canSignIn || !FIXED_BY_RECONNECT.includes(state)) {
    return RECONNECT.none;
  }

  if (state === REACH.declined) {
    return RECONNECT.offer;
  }

  const waitedOut =
    facts.triedAt === null ||
    facts.nowMs - facts.triedAt.getTime() > AUTO_RECONNECT_DAYS * DAY_MS;

  return waitedOut ? RECONNECT.auto : RECONNECT.offer;
}

function refusalOf(status: number, code: number | null): JoinOutcome {
  if (code === SERVER_LIMIT_CODE) {
    return { joined: false, reason: JOIN_FAILURE.serverLimit };
  }

  if (code === BANNED_CODE) {
    return { joined: false, reason: JOIN_FAILURE.banned };
  }

  if (
    status === UNAUTHORIZED ||
    (code !== null && GRANT_CODES.includes(code))
  ) {
    return { joined: false, reason: JOIN_FAILURE.grant };
  }

  return status === FORBIDDEN || status === NOT_FOUND
    ? { joined: false, reason: JOIN_FAILURE.bot }
    : { joined: false, reason: JOIN_FAILURE.down };
}

/*
 * What Discord's answer to "add this member" means: 201 added and 204 already a member are both a player the bot
 * now shares a server with. status 0 stands for no answer at all.
 */
export function joinOutcomeOf(
  status: number,
  code: number | null
): JoinOutcome {
  return status === ADDED || status === ALREADY_A_MEMBER
    ? { joined: true }
    : refusalOf(status, code);
}
