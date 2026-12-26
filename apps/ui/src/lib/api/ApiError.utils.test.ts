import { describe, expect, test } from "bun:test";

import { messageFromBody } from "@/lib/api/ApiError.utils";

describe("messageFromBody", () => {
  test("returns the server's error text", () => {
    expect(messageFromBody({ error: "Nope" })).toBe("Nope");
  });

  test("falls back when the body has none", () => {
    expect(messageFromBody(null)).toBe("Request failed");
    expect(messageFromBody("boom")).toBe("Request failed");
    expect(messageFromBody({ error: 5 }, "Other")).toBe("Other");
    expect(messageFromBody({}, "Other")).toBe("Other");
  });
});
