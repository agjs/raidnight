import { expect, test } from "bun:test";

import type { IHomeCommunity } from "@/components/core/AppShell/AppShell.types";
import {
  battleNetLoginPath,
  homeOfSession,
  isFilled,
  leadToolsHome,
  meClassName,
  meLinkOf,
  needsVerifyLine,
  outerLogoHref,
  tabClassName,
  tabHref
} from "@/components/core/AppShell/AppShell.utils";

const member: IHomeCommunity = {
  slug: "oak",
  name: "Oak",
  leads: false,
  admin: false
};

test("top bar class names mark the active link", () => {
  expect(tabClassName({ isActive: true }).split(" ")).toContain(
    "border-b-brass"
  );
  expect(tabClassName({ isActive: true }).split(" ")).toContain("text-brass");
  expect(tabClassName({ isActive: false }).split(" ")).toContain(
    "border-b-transparent"
  );
  expect(tabClassName({ isActive: false }).split(" ")).not.toContain(
    "border-b-brass"
  );
  expect(meClassName({ isActive: true }).split(" ")).toContain(
    "border-b-brass"
  );
  expect(meClassName({ isActive: true }).split(" ")).toContain("text-right");
  expect(meClassName({ isActive: false }).split(" ")).toContain("text-right");
  expect(meClassName({ isActive: false }).split(" ")).not.toContain(
    "border-b-brass"
  );
});

test("isFilled rejects missing and empty values", () => {
  expect(isFilled("a")).toBe(true);
  expect(isFilled("")).toBe(false);
  expect(isFilled(null)).toBe(false);
  expect(isFilled(undefined)).toBe(false);
});

test("lead tools are for leaders and admins only", () => {
  const leader = { ...member, leads: true };
  const admin = { ...member, admin: true };

  expect(leadToolsHome(null)).toBeNull();
  expect(leadToolsHome(member)).toBeNull();
  expect(leadToolsHome(leader)).toBe(leader);
  expect(leadToolsHome(admin)).toBe(admin);
});

test("links point into the community", () => {
  expect(tabHref(member, "/raid")).toBe("/c/oak/raid");
  expect(tabHref(null, "/raid")).toBe("");
  expect(outerLogoHref(member)).toBe("/c/oak/calendar");
  expect(outerLogoHref(null)).toBe("/communities");
});

test("the player link needs a home and a named character", () => {
  const character = {
    firstName: "Brakk",
    cls: "Warrior",
    spec: "warrior/protection"
  } as const;

  expect(meLinkOf(member, true, character)).toEqual({
    inside: true,
    href: "/c/oak/me",
    firstName: "Brakk",
    cls: "Warrior",
    roleText: "Tank",
    colour: "#C69B6D"
  });
  expect(meLinkOf(null, true, character)).toBeNull();
  expect(meLinkOf(member, true, undefined)).toBeNull();
  expect(meLinkOf(member, true, { ...character, firstName: "" })).toBeNull();
});

test("the verify line shows for a named, unverified character", () => {
  expect(needsVerifyLine(member, "Brakk", false)).toBe(true);
  expect(needsVerifyLine(member, "Brakk", true)).toBe(false);
  expect(needsVerifyLine(member, "Brakk", undefined)).toBe(false);
  expect(needsVerifyLine(member, "", false)).toBe(false);
  expect(needsVerifyLine(null, "Brakk", false)).toBe(false);
});

test("Battle.net sign-in returns to the current page", () => {
  expect(battleNetLoginPath("/c/oak/me")).toBe(
    "/api/auth/battlenet/login?back=%2Fc%2Foak%2Fme"
  );
});

test("the session's community carries the player's powers", () => {
  const community = { slug: "oak", name: "Oak" };

  expect(homeOfSession({ community, isLeader: true, role: "admin" })).toEqual({
    ...community,
    leads: true,
    admin: true
  });
  expect(homeOfSession({ community, isLeader: false, role: "member" })).toEqual(
    { ...community, leads: false, admin: false }
  );
  expect(
    homeOfSession({ community: null, isLeader: true, role: "admin" })
  ).toBeNull();
});
