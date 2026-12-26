/**
 * S03: sensitive routes (sign-in, join links, community creation) are limited per caller, and one caller's
 * attempts do not use up another's. The limiter takes an injected clock, so the window is checked without waiting.
 */
import { describe, expect, test } from "bun:test";

import {
  clientKey,
  createLimiter,
  RULES,
  rulesFor,
} from "../src/middleware/rate-limit";

const CALLER = "203.0.113.7";
const OTHER_CALLER = "198.51.100.9";

describe("S03 rate limit on sensitive routes", () => {
  test("sign-in and join routes carry the sensitive rule; ordinary reads do not", () => {
    expect(rulesFor("POST", "/api/auth/discord/callback")).toContain(
      RULES.sensitive
    );
    expect(rulesFor("POST", "/api/join/abc123")).toContain(RULES.sensitive);
    expect(rulesFor("GET", "/api/raids/abc")).not.toContain(RULES.sensitive);
  });

  test("a caller past the sensitive limit is refused until the window passes; another caller is not affected", () => {
    let now = 0;
    const limiter = createLimiter(() => now);
    const { limit, windowMs } = RULES.sensitive;

    for (let attempt = 0; attempt < limit; attempt += 1) {
      expect(limiter(CALLER, RULES.sensitive).ok).toBe(true);
    }

    const refused = limiter(CALLER, RULES.sensitive);

    expect(refused.ok).toBe(false);
    expect(limiter(OTHER_CALLER, RULES.sensitive).ok).toBe(true);

    now = windowMs + 1;
    expect(limiter(CALLER, RULES.sensitive).ok).toBe(true);
  });

  test("the caller's address comes from the edge header Cloudflare sets before any forwarded header", () => {
    const request = new Request("http://test/api/join/abc", {
      headers: {
        "cf-connecting-ip": CALLER,
        "x-forwarded-for": OTHER_CALLER,
      },
    });

    expect(clientKey(request)).toBe(CALLER);
  });
});
