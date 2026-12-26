import { describe, expect, test } from "bun:test";
import {
  clientKey,
  createLimiter,
  RULES,
  rulesFor,
} from "../../src/middleware/rate-limit";

describe("rate limit", () => {
  test("a caller is refused past the limit and let in again when the window ends", () => {
    let now = 1_000_000;
    const hit = createLimiter(() => now);
    const rule = { name: "t", limit: 3, windowMs: 60_000 };

    expect([1, 2, 3].map(() => hit("a", rule).ok)).toEqual([true, true, true]);
    const refused = hit("a", rule);

    expect(refused).toEqual({ ok: false, retryAfter: 60 });
    expect(hit("b", rule).ok).toBe(true); // another caller is not affected
    now += 60_001;
    expect(hit("a", rule).ok).toBe(true);
  });

  test("writes and the sensitive routes get the tighter rules", () => {
    expect(rulesFor("GET", "/api/calendar")).toEqual([RULES.all]);
    expect(rulesFor("POST", "/api/raids/3/reserves")).toEqual([
      RULES.all,
      RULES.write,
    ]);
    expect(rulesFor("POST", "/api/communities")).toEqual([
      RULES.all,
      RULES.write,
      RULES.sensitive,
    ]);
    expect(rulesFor("GET", "/api/communities")).toEqual([RULES.all]);
    expect(rulesFor("POST", "/api/communities/owls/requests")).toContain(
      RULES.sensitive
    );
    expect(rulesFor("GET", "/api/auth/discord/login")).toContain(
      RULES.sensitive
    );
    expect(rulesFor("POST", "/api/join/abc")).toContain(RULES.sensitive);
  });

  test("the caller is the address the edge reports", () => {
    const req = (h: Record<string, string>) =>
      new Request("http://x/api/me", { headers: h });

    expect(
      clientKey(
        req({
          "cf-connecting-ip": "203.0.113.9",
          "x-forwarded-for": "10.0.0.1",
        })
      )
    ).toBe("203.0.113.9");
    expect(
      clientKey(req({ "x-forwarded-for": "198.51.100.7, 10.0.0.1" }))
    ).toBe("198.51.100.7");
    expect(clientKey(req({}))).toBe("local");
  });
});
