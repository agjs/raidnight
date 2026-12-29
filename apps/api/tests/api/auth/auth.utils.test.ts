import { describe, expect, test } from "bun:test";
import {
  backPathOf,
  discordAuthorizeUrl,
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
          back: "/c/the-late-shift/raid",
        })
      )
    );

    expect(saved).toEqual({
      state: "s1",
      timeZone: "Europe/Copenhagen",
      invite: "a|b c",
      raidId: UNKNOWN_RAID,
      back: "/c/the-late-shift/raid",
    });
  });

  test("a raid that is not an id never reaches the cookie, and an older cookie has none", () => {
    const cookie = oauthStateCookieOf({
      state: "s1",
      timeZone: "UTC",
      invite: "",
      raid: "//evil.example",
      back: "//evil.example/x",
    });

    expect(cookie).not.toContain("evil");
    expect(parseOAuthState(savedValueOf(cookie)).raidId).toBeNull();
    expect(parseOAuthState(savedValueOf(cookie)).back).toBeNull();
    expect(parseOAuthState("s1|UTC|code")).toMatchObject({
      invite: "code",
      raidId: null,
    });
  });
});

describe("the page a sign-in comes back to", () => {
  test("only a path of the site is kept", () => {
    expect(backPathOf("/c/the-late-shift/raid")).toBe("/c/the-late-shift/raid");
    expect(backPathOf("/communities")).toBe("/communities");
    expect(backPathOf("https://evil.example/")).toBeNull();
    expect(backPathOf("//evil.example")).toBeNull();
    expect(backPathOf("/c/x?next=https://evil.example")).toBeNull();
    expect(backPathOf("")).toBeNull();
    expect(backPathOf(undefined)).toBeNull();
  });
});

describe("Discord's consent page", () => {
  const input = {
    clientId: "123",
    redirectUri: "https://raidnight.test/api/auth/discord/callback",
    state: "s1",
  };

  test("without a home server it asks for the player's name only", () => {
    const url = new URL(discordAuthorizeUrl({ ...input, homeServer: false }));

    expect(url.origin + url.pathname).toBe(
      "https://discord.com/oauth2/authorize"
    );
    expect(url.searchParams.get("scope")).toBe("identify");
    expect(url.searchParams.get("client_id")).toBe("123");
    expect(url.searchParams.get("redirect_uri")).toBe(input.redirectUri);
    expect(url.searchParams.get("response_type")).toBe("code");
    expect(url.searchParams.get("state")).toBe("s1");
  });

  test("with a home server it also asks to add the player to servers, separated the way Discord writes it", () => {
    const address = discordAuthorizeUrl({ ...input, homeServer: true });

    expect(address).toContain("scope=identify%20guilds.join");
    expect(address).not.toContain("+");
    expect(new URL(address).searchParams.get("scope")).toBe(
      "identify guilds.join"
    );
  });
});
