import { describe, expect, test } from "bun:test";

import type { IMyReach } from "@/lib/reach/Reach.types";
import {
  isJoining,
  reachNotice,
  shouldReconnect,
  unreachableLine
} from "@/lib/reach/Reach.utils";

const reach = (
  state: IMyReach["state"],
  reconnect: IMyReach["reconnect"] = "offer",
  homeServer = true
): IMyReach => ({ state, reconnect, homeServer });

describe("reachNotice", () => {
  test("says nothing to a player the bot reaches, or who switched the messages off", () => {
    expect(reachNotice(undefined)).toBeNull();
    expect(reachNotice(reach("ok", "none"))).toBeNull();
    expect(reachNotice(reach("messages-off", "none"))).toBeNull();
  });

  test("a player who is not in the server is offered Discord again, whether asked by the site or not", () => {
    expect(reachNotice(reach("not-joined"))).toEqual({
      text: "The bot cannot message you on Discord yet.",
      action: "reconnect"
    });
    expect(reachNotice(reach("declined"))).toEqual({
      text: "The bot cannot message you on Discord yet.",
      action: "reconnect"
    });
    expect(reachNotice(reach("not-joined", "auto"))?.action).toBe("reconnect");
  });

  test("each failure says its own reason", () => {
    expect(reachNotice(reach("server-limit"))?.text).toBe(
      "You are in too many Discord servers. Leave one."
    );
    expect(reachNotice(reach("join-failed"))?.text).toBe(
      "Discord did not let the bot reach you. Try again."
    );
    expect(reachNotice(reach("banned", "none"))).toEqual({
      text: "You are banned from the Raid Night Discord server.",
      action: null
    });
  });

  test("in the server and still refused: how to allow direct messages, with Discord's own help", () => {
    expect(reachNotice(reach("refused", "none"))).toEqual({
      text: "Allow direct messages from the Raid Night server.",
      action: "help"
    });
  });

  test("a server without a Discord server of its own points at none", () => {
    expect(reachNotice(reach("refused", "none", false))).toEqual({
      text: "Discord refuses the bot's messages to you.",
      action: null
    });
  });

  test("no button where Discord sign-in is not set up", () => {
    expect(reachNotice(reach("not-joined", "none"))?.action).toBeNull();
  });

  test("every line fits one line of a phone", () => {
    const states: IMyReach["state"][] = [
      "not-joined",
      "declined",
      "join-failed",
      "server-limit",
      "banned",
      "refused"
    ];

    for (const state of states) {
      expect(reachNotice(reach(state))?.text.length).toBeLessThanOrEqual(50);
    }
  });
});

describe("unreachableLine", () => {
  test("nothing when the bot reaches everyone", () => {
    expect(unreachableLine(undefined)).toBeNull();
    expect(unreachableLine({ names: [], players: 31 })).toBeNull();
  });

  test("three or fewer are named", () => {
    expect(unreachableLine({ names: ["Ada"], players: 31 })).toEqual({
      before: "The bot cannot reach",
      who: "Ada",
      names: null
    });
    expect(
      unreachableLine({ names: ["Ada", "Bo", "Cy"], players: 31 })?.who
    ).toBe("Ada, Bo, Cy");
  });

  test("more are counted out of everyone, with the names one tap away", () => {
    expect(
      unreachableLine({ names: ["Ada", "Bo", "Cy", "Di", "Ed"], players: 31 })
    ).toEqual({
      before: "The bot cannot reach",
      who: "5 of 31 players",
      names: "Ada, Bo, Cy, Di, Ed"
    });
  });
});

const RAID = "3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b";

/** A member with their setup done, on a page of their own community. */
const at = (pathname: string) => ({
  pathname,
  isMemberHere: true,
  isSettled: true
});

const HOME = at("/c/oak/raid");

describe("shouldReconnect: the site sends a member to Discord by itself", () => {
  test("only when the server says so", () => {
    expect(shouldReconnect(reach("not-joined", "auto"), false, HOME)).toBe(
      true
    );
    expect(shouldReconnect(reach("not-joined", "offer"), false, HOME)).toBe(
      false
    );
    expect(shouldReconnect(reach("not-joined", "none"), false, HOME)).toBe(
      false
    );
    expect(shouldReconnect(undefined, false, HOME)).toBe(false);
  });

  test("never twice in one browser session, whatever the server says", () => {
    expect(shouldReconnect(reach("not-joined", "auto"), true, HOME)).toBe(
      false
    );
  });

  test("never from a page where the person is signing in or joining", () => {
    const auto = reach("not-joined", "auto");

    for (const pathname of [
      "/",
      "/signin",
      "/join/Ab_C-9xZq",
      `/raid/${RAID}`,
      "/welcome",
      "/c/oak/welcome",
      `/c/oak/welcome/raid/${RAID}`
    ]) {
      expect(isJoining(at(pathname))).toBe(true);
      expect(shouldReconnect(auto, false, at(pathname))).toBe(false);
    }
  });

  test("never from a raid link's invitation: a page of a community they are not in", () => {
    const invited = {
      pathname: `/c/oak/raid/${RAID}/loot`,
      isMemberHere: false,
      isSettled: true
    };

    expect(shouldReconnect(reach("not-joined", "auto"), false, invited)).toBe(
      false
    );
  });

  test("never before their setup is done, and not while the session is unknown", () => {
    const unsettled = { ...HOME, isSettled: false };

    expect(shouldReconnect(reach("not-joined", "auto"), false, unsettled)).toBe(
      false
    );
  });

  test("a settled member is sent from their community's pages and the list of communities", () => {
    for (const pathname of [
      `/c/oak/raid/${RAID}`,
      "/c/oak/me/times",
      "/c/oak/organize",
      "/communities"
    ]) {
      expect(isJoining(at(pathname))).toBe(false);
    }
  });
});
