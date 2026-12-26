import { describe, expect, test } from "bun:test";

import type { IBossRequest } from "@/lib/raid/Raid.types";

import { whoNote } from "@/features/raid/components/BossRequestLine/BossRequestLine.utils";

const request: IBossRequest = {
  id: "q1",
  raidId: "r1",
  fromName: "Jaina",
  mine: false,
  onBench: false,
  bossIndex: 0,
  replacesName: null,
  status: "open"
};

describe("whoNote", () => {
  test("says you before anything else", () => {
    expect(whoNote({ ...request, mine: true, onBench: true })).toBe(" (you)");
  });

  test("notes the bench, or nothing", () => {
    expect(whoNote({ ...request, onBench: true })).toBe(", on the bench,");
    expect(whoNote(request)).toBe("");
  });
});
