import { describe, expect, test } from "bun:test";

import {
  messageOrNull,
  requestSentToast
} from "@/features/communities/components/AskToJoin/AskToJoin.utils";

describe("messageOrNull", () => {
  test("sends a trimmed message, or nothing when it is blank", () => {
    expect(messageOrNull("  free Tuesdays  ")).toBe("free Tuesdays");
    expect(messageOrNull("   ")).toBeNull();
    expect(messageOrNull("")).toBeNull();
  });
});

test("the confirmation names the community", () => {
  expect(requestSentToast("The Late Shift")).toBe(
    "Your request went to The Late Shift."
  );
});
