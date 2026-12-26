import { expect, test } from "bun:test";

import {
  homeCommunity,
  isRedirectTarget,
  raidPath,
  soleCommunity
} from "@/app/router/routes.utils";

const oak = { slug: "oak" };
const elm = { slug: "elm" };
const none: (typeof oak)[] = [];

test("only a non-empty address is a redirect target", () => {
  expect(isRedirectTarget("/x")).toBe(true);
  expect(isRedirectTarget("")).toBe(false);
  expect(isRedirectTarget(null)).toBe(false);
  expect(isRedirectTarget(undefined)).toBe(false);
});

test("home is the last community, else the first, else none", () => {
  expect(homeCommunity([oak, elm], "elm")).toBe(elm);
  expect(homeCommunity([oak, elm], "gone")).toBe(oak);
  expect(homeCommunity([oak, elm], null)).toBe(oak);
  expect(homeCommunity(none, null)).toBeUndefined();
});

test("a sole community exists only with exactly one", () => {
  expect(soleCommunity([oak])).toBe(oak);
  expect(soleCommunity([oak, elm])).toBeUndefined();
  expect(soleCommunity(none)).toBeUndefined();
});

test("raid path carries the tab when given, encoded", () => {
  expect(raidPath("r 1", undefined)).toBe("/raid/r%201");
  expect(raidPath("r1", "")).toBe("/raid/r1");
  expect(raidPath("r1", "loot")).toBe("/raid/r1/loot");
});
