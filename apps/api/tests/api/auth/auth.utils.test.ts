import { describe, expect, test } from "bun:test";
import {
  oauthStateCookieOf,
  parseOAuthState,
  raidIdOf,
} from "../../../src/api/auth/auth.utils";

const UNKNOWN_RAID = "00000000-0000-4000-8000-000000000000";

/** The value of the cookie the browser sends back, as the callback reads it. */
function savedValueOf(cookie: string): string {
  const [pair = ""] = cookie.split(";");

  return pair.slice(pair.indexOf("=") + 1);
}

describe("the raid a sign-in carries", () => {
  test("only a raid id is kept", () => {
    expect(raidIdOf(UNKNOWN_RAID)).toBe(UNKNOWN_RAID);
    expect(raidIdOf(UNKNOWN_RAID.toUpperCase())).toBe(UNKNOWN_RAID);
    expect(raidIdOf("https://evil.example/")).toBeNull();
    expect(raidIdOf(`${UNKNOWN_RAID}/../x`)).toBeNull();
    expect(raidIdOf("")).toBeNull();
    expect(raidIdOf(undefined)).toBeNull();
  });

  test("the state cookie carries the invite and the raid to the callback", () => {
    const saved = parseOAuthState(
      savedValueOf(
        oauthStateCookieOf({
          state: "s1",
          timeZone: "Europe/Copenhagen",
          invite: "a|b c",
          raid: UNKNOWN_RAID,
        })
      )
    );

    expect(saved).toEqual({
      state: "s1",
      timeZone: "Europe/Copenhagen",
      invite: "a|b c",
      raidId: UNKNOWN_RAID,
    });
  });

  test("a raid that is not an id never reaches the cookie, and an older cookie has none", () => {
    const cookie = oauthStateCookieOf({
      state: "s1",
      timeZone: "UTC",
      invite: "",
      raid: "//evil.example",
    });

    expect(cookie).not.toContain("evil");
    expect(parseOAuthState(savedValueOf(cookie)).raidId).toBeNull();
    expect(parseOAuthState("s1|UTC|code")).toMatchObject({
      invite: "code",
      raidId: null,
    });
  });
});
