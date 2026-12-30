import { describe, expect, test } from "bun:test";

import {
  describePlayers,
  inviteMeterWidth,
  organizeHref,
  planText
} from "@/features/raid/components/GettingStarted/GettingStarted.utils";

describe("gettingStarted utils", () => {
  test("counts players against the smallest raid", () => {
    expect(describePlayers(1)).toBe(
      "1 player so far. The smallest raid takes 10."
    );
    expect(describePlayers(3)).toBe(
      "3 players so far. The smallest raid takes 10."
    );
  });

  test("fills the invite bar up to full", () => {
    expect(inviteMeterWidth(0)).toBe("0%");
    expect(inviteMeterWidth(3)).toBe("30%");
    expect(inviteMeterWidth(25)).toBe("100%");
  });

  test("prompts for a plan until one is proposed", () => {
    expect(planText(null)).toBe(
      "Pick the raid and the time. Players are asked on Discord."
    );
    expect(planText("Onyxia")).toBe("Onyxia is proposed.");
  });

  test("links to the raid with the leader's drawer open", () => {
    expect(organizeHref("a b&c")).toBe("/raid/a%20b%26c?run=1");
  });
});
