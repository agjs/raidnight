import { describe, expect, test } from "bun:test";

import { discordLoginUrl, joinLoginUrl } from "@/lib/auth/Auth.urls";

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
  });
});
