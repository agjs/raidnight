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
  const RAID = "3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b";

  test("the app's own pages are kept, with capitals and a query string", () => {
    for (const page of [
      "/",
      "/communities",
      "/c/the-late-shift/raid",
      `/c/the-late-shift/raid/${RAID}/loot`,
      `/join/Ab_C-9xZq?raid=${RAID}`,
      "/c/the-late-shift/me/times?week=2026-12-28&from=a.b",
      "/c/the-late-shift/lead/",
    ]) {
      expect(backPathOf(page)).toBe(page);
    }
  });

  test("anything that could leave the site, or is not a page, is dropped", () => {
    for (const address of [
      "https://evil.example/",
      "//evil.example",
      "//evil",
      "/\\evil.example",
      "/a//evil",
      "/c/x?next=https://evil.example",
      "/c/x?next=//evil",
      "/c/x#//evil",
      "/a/../b",
      "/a@evil.example",
      "javascript:alert(1)",
      " /c/x",
      "c/x",
      "/api/auth/discord/login",
      "/api",
      "",
    ]) {
      expect(backPathOf(address)).toBeNull();
    }

    expect(backPathOf(undefined)).toBeNull();
    expect(backPathOf(null)).toBeNull();
  });

  test("a page with a query string survives the state cookie", () => {
    const back = `/join/Ab_C-9xZq?raid=${RAID}`;
    const saved = parseOAuthState(
      savedValueOf(
        oauthStateCookieOf({
          state: "s1",
          timeZone: "UTC",
          invite: "",
          raid: "",
          back,
        })
      )
    );

    expect(saved.back).toBe(back);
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
