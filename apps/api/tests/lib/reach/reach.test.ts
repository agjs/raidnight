import { describe, expect, test } from "bun:test";
import {
  isCannotMessage,
  isReachable,
  joinOutcomeOf,
  reachStateOf,
  reconnectOf,
} from "../../../src/lib/reach/reach";
import { type IReachFacts } from "../../../src/lib/reach/reach.types";

const DAY = 86_400_000;
const NOT_JOINED = "not-joined";
const DISCORD_DOWN = "discord-down";
const JOIN_FAILED = "join-failed";
const SERVER_LIMIT = "server-limit";
const REFUSED = "refused";
const DECLINED = "declined";
const BANNED = "banned";
const NOW = Date.UTC(2026, 11, 28, 12);
const JOINED = new Date(NOW - 10 * DAY);

const inServer: IReachFacts = {
  homeServer: true,
  messagesOff: false,
  joinedAt: JOINED,
  joinError: null,
  lastFailure: null,
};

function refusedAt(ms: number, code: number | null, text: string | null) {
  return { failedAt: new Date(ms), code, text };
}

describe("whether the bot can message a player", () => {
  test("in the home server, messages on, nothing refused: reachable", () => {
    expect(reachStateOf(inServer)).toBe("ok");
    expect(isReachable(reachStateOf(inServer))).toBe(true);
  });

  test("without a home server nobody needs to be in one", () => {
    expect(
      reachStateOf({ ...inServer, homeServer: false, joinedAt: null })
    ).toBe("ok");
  });

  test("messages switched off comes first", () => {
    expect(reachStateOf({ ...inServer, messagesOff: true })).toBe(
      "messages-off"
    );
    expect(
      reachStateOf({ ...inServer, messagesOff: true, joinedAt: null })
    ).toBe("messages-off");
  });

  test("not in the home server: the reason the last try failed, if it did", () => {
    const out = { ...inServer, joinedAt: null };

    expect(reachStateOf(out)).toBe(NOT_JOINED);
    expect(reachStateOf({ ...out, joinError: DECLINED })).toBe(DECLINED);
    expect(reachStateOf({ ...out, joinError: SERVER_LIMIT })).toBe(
      SERVER_LIMIT
    );
    expect(reachStateOf({ ...out, joinError: BANNED })).toBe(BANNED);
    expect(reachStateOf({ ...out, joinError: "bot-permission" })).toBe(
      JOIN_FAILED
    );
    expect(reachStateOf({ ...out, joinError: DISCORD_DOWN })).toBe(JOIN_FAILED);
    expect(isReachable(reachStateOf(out))).toBe(false);
  });

  test("a failed try does not take away a place in the server confirmed before", () => {
    expect(reachStateOf({ ...inServer, joinError: DISCORD_DOWN })).toBe("ok");
  });

  test("in the server, and Discord refused the latest message: refused", () => {
    expect(
      reachStateOf({
        ...inServer,
        lastFailure: refusedAt(NOW, 50_007, "x failed with 403"),
      })
    ).toBe(REFUSED);
    expect(
      reachStateOf({
        ...inServer,
        homeServer: false,
        joinedAt: null,
        lastFailure: refusedAt(
          NOW,
          null,
          "POST /channels/1/messages failed with 403"
        ),
      })
    ).toBe(REFUSED);
  });

  test("a refusal from before the player was added says nothing about now", () => {
    expect(
      reachStateOf({
        ...inServer,
        lastFailure: refusedAt(JOINED.getTime() - DAY, 50_007, null),
      })
    ).toBe("ok");
  });

  test("refused for want of a shared server after being added: they left, and are to be added again", () => {
    expect(
      reachStateOf({ ...inServer, lastFailure: refusedAt(NOW, 50_278, null) })
    ).toBe(NOT_JOINED);
  });

  test("a failure that is not Discord refusing the player is not unreachable", () => {
    expect(
      reachStateOf({
        ...inServer,
        lastFailure: refusedAt(NOW, null, "network down"),
      })
    ).toBe("ok");
    expect(
      reachStateOf({ ...inServer, lastFailure: refusedAt(NOW, 10_003, null) })
    ).toBe("ok");
  });
});

describe("which failures are Discord refusing the player", () => {
  test("the two codes, and the 403 text of a failure stored before codes were kept", () => {
    expect(isCannotMessage(50_007, null)).toBe(true);
    expect(isCannotMessage(50_278, null)).toBe(true);
    expect(isCannotMessage(50_013, "x failed with 403")).toBe(false);
    expect(
      isCannotMessage(null, "POST /channels/1/messages failed with 403")
    ).toBe(true);
    expect(
      isCannotMessage(null, "POST /channels/1/messages failed with 500")
    ).toBe(false);
    expect(isCannotMessage(null, null)).toBe(false);
  });
});

describe("sending a player to Discord again", () => {
  const fresh = { canSignIn: true, triedAt: null, nowMs: NOW };

  test("once by itself for a player who is not in the server", () => {
    expect(reconnectOf(NOT_JOINED, fresh)).toBe("auto");
    expect(reconnectOf(JOIN_FAILED, fresh)).toBe("auto");
    expect(reconnectOf(SERVER_LIMIT, fresh)).toBe("auto");
  });

  test("not again by itself for some days after a try, only offered", () => {
    const tried = { ...fresh, triedAt: new Date(NOW - DAY) };

    expect(reconnectOf(NOT_JOINED, tried)).toBe("offer");
    expect(reconnectOf(JOIN_FAILED, tried)).toBe("offer");
    expect(
      reconnectOf(NOT_JOINED, { ...fresh, triedAt: new Date(NOW - 8 * DAY) })
    ).toBe("auto");
  });

  test("never by itself after a no, however long ago", () => {
    expect(reconnectOf(DECLINED, fresh)).toBe("offer");
    expect(
      reconnectOf(DECLINED, { ...fresh, triedAt: new Date(NOW - 90 * DAY) })
    ).toBe("offer");
  });

  test("nothing to do for a reachable player, a ban, a refusal or messages off", () => {
    expect(reconnectOf("ok", fresh)).toBe("none");
    expect(reconnectOf(BANNED, fresh)).toBe("none");
    expect(reconnectOf(REFUSED, fresh)).toBe("none");
    expect(reconnectOf("messages-off", fresh)).toBe("none");
  });

  test("nowhere to send anyone when Discord sign-in is not set up", () => {
    expect(reconnectOf(NOT_JOINED, { ...fresh, canSignIn: false })).toBe(
      "none"
    );
  });
});

describe("Discord's answer to adding a member", () => {
  test("201 added and 204 already a member both count as in the server", () => {
    expect(joinOutcomeOf(201, null)).toEqual({ joined: true });
    expect(joinOutcomeOf(204, null)).toEqual({ joined: true });
  });

  test("each refusal keeps its reason", () => {
    expect(joinOutcomeOf(400, 30_001)).toEqual({
      joined: false,
      reason: SERVER_LIMIT,
    });
    expect(joinOutcomeOf(403, 40_007)).toEqual({
      joined: false,
      reason: BANNED,
    });
    expect(joinOutcomeOf(403, 50_013)).toEqual({
      joined: false,
      reason: "bot-permission",
    });
    expect(joinOutcomeOf(404, 10_004)).toEqual({
      joined: false,
      reason: "bot-permission",
    });
    expect(joinOutcomeOf(403, 50_025)).toEqual({
      joined: false,
      reason: "grant-refused",
    });
    expect(joinOutcomeOf(401, null)).toEqual({
      joined: false,
      reason: "grant-refused",
    });
    expect(joinOutcomeOf(503, null)).toEqual({
      joined: false,
      reason: DISCORD_DOWN,
    });
    expect(joinOutcomeOf(429, null)).toEqual({
      joined: false,
      reason: DISCORD_DOWN,
    });
    expect(joinOutcomeOf(0, null)).toEqual({
      joined: false,
      reason: DISCORD_DOWN,
    });
  });
});
