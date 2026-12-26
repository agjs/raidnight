import { describe, expect, test } from "bun:test";

import { ApiError } from "@/lib/api/ApiError";
import { messageFromBody } from "@/lib/api/ApiError.utils";

describe("ApiError", () => {
  test("carries the status and the message", () => {
    const e = new ApiError(409, "Already reserved");

    expect(e).toBeInstanceOf(Error);
    expect(e.status).toBe(409);
    expect(e.message).toBe("Already reserved");
    expect(e.name).toBe("ApiError");
  });
});

describe("messageFromBody", () => {
  test("reads the error text of a server body", () => {
    expect(messageFromBody({ error: "Nope" })).toBe("Nope");
  });

  test("falls back when there is no error text", () => {
    expect(messageFromBody({ message: "other" })).toBe("Request failed");
    expect(messageFromBody(null)).toBe("Request failed");
    expect(messageFromBody({ error: 5 }, "custom")).toBe("custom");
  });
});
