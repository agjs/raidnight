import { expect, test } from "bun:test";

import { communityPath, slugOfPath } from "@/lib/community/community";
import {
  entryRedirect,
  outerRedirect,
  raidIdOf,
  raidIdOfPath,
  raidOr,
  returnPathOf
} from "@/lib/raid/entry";
import type { ISession } from "@/lib/session/Session.types";

const base = {
  isLeader: false,
  role: "member" as const,
  community: null,
  communities: [],
  platformOwner: false,
  timesDue: false
};
const out: ISession = { ...base, signedIn: false, setupDone: false };
const inNoTimes: ISession = {
  ...base,
  signedIn: true,
  setupDone: true,
  timesDue: true
};
const inNew: ISession = { ...base, signedIn: true, setupDone: false };
const inDone: ISession = { ...base, signedIn: true, setupDone: true };

test("outside a community, signed out: only the start page, sign-in, how it works and invite links", () => {
  expect(outerRedirect(out, "/")).toBeNull();
  expect(outerRedirect(out, "/how-it-works")).toBeNull();
  expect(outerRedirect(out, "/signin")).toBeNull();
  expect(outerRedirect(out, "/join/abc123")).toBeNull();
  expect(outerRedirect(out, "/communities")).toBe("/");
  expect(outerRedirect(out, "/welcome")).toBe("/");
});

test("a community's own page is open to a visitor, and signing in returns to it", () => {
  const page = "/communities/the-late-shift?apply=1";

  expect(outerRedirect(out, "/communities/the-late-shift")).toBeNull();
  expect(outerRedirect(out, "/communities/the-late-shift/raids")).toBe("/");
  expect(outerRedirect(inDone, "/signin", null, page)).toBe(page);
  expect(returnPathOf(page)).toBe(page);
  expect(returnPathOf("/communities/the-late-shift")).not.toBeNull();
});

test("an address to return to that is not a community's page is no address", () => {
  for (const typed of [
    null,
    "",
    "https://evil.example/communities/x",
    "//evil.example",
    "/\\\\evil.example",
    "/communities/../api/auth/logout",
    "/communities/x?apply=1&next=//evil.example",
    "/communities/x\n",
    "javascript:alert(1)"
  ]) {
    expect(returnPathOf(typed)).toBeNull();
  }
});

test("outside a community, signed in: everything but the sign-in page", () => {
  expect(outerRedirect(inDone, "/signin")).toBe("/");
  expect(outerRedirect(inDone, "/communities")).toBeNull();
  expect(outerRedirect(inDone, "/how-it-works")).toBeNull();
  expect(outerRedirect(inDone, "/join/abc123")).toBeNull();
});

test("inside a community before a character exists: setup only", () => {
  expect(entryRedirect(inNew, "/")).toBe("/welcome");
  expect(entryRedirect(inNew, "/welcome")).toBeNull();
  expect(entryRedirect(inNew, "/raid")).toBe("/welcome");
});

test("inside a community with a character: the app, starting at the calendar", () => {
  expect(entryRedirect(inDone, "/")).toBe("/calendar");
  expect(entryRedirect(inDone, "/raid/12")).toBeNull();
  expect(entryRedirect(inDone, "/welcome")).toBeNull();
});

test("a community is read from the address", () => {
  expect(slugOfPath("/c/the-late-shift/raid/12")).toBe("the-late-shift");
  expect(slugOfPath("/c/the-late-shift")).toBe("the-late-shift");
  expect(slugOfPath("/communities/the-late-shift")).toBeNull();
  expect(slugOfPath("/")).toBeNull();
  expect(communityPath("owls", "/me")).toBe("/c/owls/me");
});

const RAID = "3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b";

test("only a raid id counts as a raid", () => {
  expect(raidIdOf(RAID)).toBe(RAID);
  expect(raidIdOf(RAID.toUpperCase())).toBe(RAID);
  expect(raidIdOf("12")).toBeNull();
  expect(raidIdOf("https://evil.example")).toBeNull();
  expect(raidIdOf(`${RAID}/../../x`)).toBeNull();
  expect(raidIdOf(null)).toBeNull();
  expect(raidIdOfPath(`/raid/${RAID}/loot`)).toBe(RAID);
  expect(raidIdOfPath(`/me/${RAID}`)).toBeNull();
  expect(raidOr(RAID, "/calendar")).toBe(`/raid/${RAID}`);
  expect(raidOr(null, "/calendar")).toBe("/calendar");
});

test("a signed-out visitor on a raid link keeps the raid to the start page, and signing in returns to it", () => {
  expect(outerRedirect(out, `/raid/${RAID}`)).toBe(`/?raid=${RAID}`);
  expect(outerRedirect(out, `/raid/${RAID}/loot`)).toBe(`/?raid=${RAID}`);
  expect(outerRedirect(out, "/raid/not-a-raid")).toBe("/");
  expect(outerRedirect(inDone, "/signin", RAID)).toBe(`/raid/${RAID}`);
  expect(outerRedirect(out, "/signin", RAID)).toBeNull();
});

test("a raid link keeps its raid through setup", () => {
  expect(entryRedirect(inNew, `/raid/${RAID}`)).toBe(`/welcome/raid/${RAID}`);
  expect(entryRedirect(inNew, `/raid/${RAID}/loot`)).toBe(
    `/welcome/raid/${RAID}`
  );
  expect(entryRedirect(inNew, `/welcome/raid/${RAID}`)).toBeNull();
  expect(entryRedirect(inNew, "/raid/not-a-raid")).toBe("/welcome");
});

test("a member with a character but no usual times is sent to setup, keeping the raid, until they are set", () => {
  expect(entryRedirect(inNoTimes, "/calendar")).toBe("/welcome");
  expect(
    entryRedirect(inNoTimes, "/raid/0b8f3a52-1c7e-4d2a-9f6b-3e5d7c9a1b24")
  ).toBe("/welcome/raid/0b8f3a52-1c7e-4d2a-9f6b-3e5d7c9a1b24");
  expect(entryRedirect(inNoTimes, "/welcome")).toBeNull();
  expect(entryRedirect(inDone, "/calendar")).toBeNull();
});
