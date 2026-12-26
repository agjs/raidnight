import { describe, expect, test } from "bun:test";

import {
  messageOrNull,
  requestSentToast
} from "@/features/communities/components/AskToJoin/AskToJoin.utils";

describe("messageOrNull", () => {
  test("trims the message and treats blank as none", () => {
    expect(messageOrNull("  hello ")).toBe("hello");
    expect(messageOrNull("   ")).toBeNull();
    expect(messageOrNull("")).toBeNull();
  });
});

describe("requestSentToast", () => {
  test("names the community", () => {
    expect(requestSentToast("Nightfall")).toBe(
      "Your request went to Nightfall."
    );
  });
});
