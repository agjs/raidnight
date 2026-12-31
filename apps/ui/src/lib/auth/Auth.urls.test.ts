import { describe, expect, test } from "bun:test";

import {
  discordLoginUrl,
  joinLoginUrl,
  pageOf,
  reconnectUrl,
  signInPath
} from "@/lib/auth/Auth.urls";

const RAID = "3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b";

describe("login addresses", () => {
  test("sends the reader's time zone to Discord sign-in", () => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const url = new URL(discordLoginUrl(), "http://x");

    expect(url.pathname).toBe("/api/auth/discord/login");
    expect(url.searchParams.get("tz")).toBe(zone);
  });

  test("carries the invite code, escaped", () => {
    const url = new URL(joinLoginUrl("a b&c"), "http://x");

    expect(url.searchParams.get("invite")).toBe("a b&c");
    expect(url.searchParams.has("raid")).toBe(false);
  });

  test("carries the raid of a raid link, with and without an invite", () => {
    const plain = new URL(discordLoginUrl(RAID), "http://x");
    const invited = new URL(joinLoginUrl("abc", RAID), "http://x");

    expect(plain.searchParams.get("raid")).toBe(RAID);
    expect(invited.searchParams.get("raid")).toBe(RAID);
    expect(invited.searchParams.get("invite")).toBe("abc");
    expect(signInPath(RAID)).toBe(`/signin?raid=${RAID}`);
    expect(signInPath(null)).toBe("/signin");
  });
});

describe("going through Discord again", () => {
  test("the page to come back to keeps its path and its query string", () => {
    const page = pageOf({
      pathname: "/join/Ab_C-9xZq",
      search: `?raid=${RAID}`
    });
    const url = new URL(reconnectUrl(page), "http://x");

    expect(page).toBe(`/join/Ab_C-9xZq?raid=${RAID}`);
    expect(url.searchParams.get("back")).toBe(page);
    expect(url.searchParams.has("raid")).toBe(false);
    expect(pageOf({ pathname: "/c/oak/raid", search: "" })).toBe("/c/oak/raid");
  });
});
