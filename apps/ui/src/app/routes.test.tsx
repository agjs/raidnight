import type { RouteObject } from "react-router-dom";

import { expect, test } from "bun:test";

import { appRoutes } from "@/app/routes";

function paths(routes: RouteObject[]): string[] {
  return routes.flatMap((route) => [
    ...(route.path === undefined ? [] : [route.path]),
    ...paths(route.children ?? [])
  ]);
}

test("a community answers exactly its own addresses", () => {
  expect(paths(appRoutes("oak"))).toEqual([
    "/welcome",
    "/welcome/raid/:raidId",
    "/calendar",
    "/raid",
    "/raid/:raidId",
    "/raid/:raidId/:tab",
    "/you",
    "/me/:part?",
    "/player/:who",
    "/lead/:section?",
    "/settings",
    "/organize",
    "/communities",
    "/communities/:slug",
    "/looking-for",
    "*"
  ]);
});

test("outside a community the addresses are the public ones and the old links", () => {
  const outer = [
    "/",
    "/signin",
    "/join/:code",
    "/how-it-works",
    "/communities/:slug",
    "/communities",
    "/raid/:raidId",
    "/raid/:raidId/:tab",
    "/calendar",
    "/raid",
    "/me",
    "/lead",
    "/lead/:section",
    "/organize",
    "/settings",
    "*"
  ];

  expect(paths(appRoutes(null))).toEqual(outer);
  expect(paths(appRoutes(""))).toEqual(outer);
});
