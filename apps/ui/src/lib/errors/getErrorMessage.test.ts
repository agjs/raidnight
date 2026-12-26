import { expect, test } from "bun:test";

import { getErrorMessage } from "./getErrorMessage";

test("gives the message of an error", () => {
  expect(getErrorMessage(new Error("Nope"))).toBe("Nope");
});

test("gives a thrown text as it is, and anything else a fixed word", () => {
  expect(getErrorMessage("plain text")).toBe("plain text");
  expect(getErrorMessage({ code: 1 })).toBe("Unknown error");
});
