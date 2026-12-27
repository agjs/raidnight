import { expect, test } from "bun:test";

import { communityPath, slugOfPath } from "@/lib/community/community";
import { entryRedirect, outerRedirect } from "@/lib/raid/entry";
import type { ISession } from "@/lib/session/Session.types";

const base = {
  isLeader: false,
  role: "member" as const,
  community: null,
  communities: [],
  platformOwner: false
};
const out: ISession = { ...base, signedIn: false, setupDone: false };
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
