import { describe, expect, test } from "bun:test";

import {
  describePlayers,
  inviteMeterWidth,
  organizeHref,
  planText
} from "@/features/raid/components/GettingStarted/GettingStarted.utils";

describe("describePlayers", () => {
  test("uses the singular for one player", () => {
    expect(describePlayers(1)).toBe(
      "1 player so far. The smallest raid takes 10."
    );
  });

  test("uses the plural otherwise", () => {
    expect(describePlayers(4)).toBe(
      "4 players so far. The smallest raid takes 10."
    );
  });
});

describe("inviteMeterWidth", () => {
  test("fills in proportion to the smallest raid", () => {
    expect(inviteMeterWidth(5)).toBe("50%");
  });

  test("never goes past full", () => {
    expect(inviteMeterWidth(25)).toBe("100%");
  });
});

describe("planText", () => {
  test("asks for a raid while none is proposed", () => {
    expect(planText(null)).toBe(
      "Pick the raid and the time. Players are asked on Discord."
    );
  });

  test("names the proposed raid", () => {
    expect(planText("Karazhan")).toBe("Karazhan is proposed.");
  });
});

describe("organizeHref", () => {
  test("links to the raid with the leader's drawer open", () => {
    expect(organizeHref("r1")).toBe("/raid/r1?run=1");
  });
});
