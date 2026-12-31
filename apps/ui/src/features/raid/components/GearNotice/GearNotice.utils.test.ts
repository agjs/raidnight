import { describe, expect, test } from "bun:test";

import type { IMyGear } from "@/lib/raid/Raid.types";

import {
  gearDetail,
  gearHeadline
} from "@/features/raid/components/GearNotice/GearNotice.utils";

const BAR = {
  name: "0.5 set or equal",
  score: 780,
  about: "Best dungeon gear, with some epics"
};

const mine = (over: Partial<IMyGear> = {}): IMyGear => ({
  name: "Mirel",
  score: 762,
  itemLevel: 61.4,
  verified: true,
  verdict: "below",
  letIn: false,
  asked: false,
  ...over
});

describe("gearHeadline", () => {
  test("under the bar: both numbers", () => {
    expect(gearHeadline(BAR, mine())).toBe(
      "Mirel has gear score 762 · this raid needs 780"
    );
  });

  test("never verified: the gear is not on record", () => {
    expect(gearHeadline(BAR, mine({ verified: false, score: null }))).toBe(
      "Mirel has no gear on record · this raid needs 780"
    );
  });

  test("verified, not read yet", () => {
    expect(gearHeadline(BAR, mine({ score: null }))).toBe(
      "Mirel's gear is not read yet · this raid needs 780"
    );
  });
});

describe("gearDetail", () => {
  test("under the bar: not signed up, and a leader can let them in", () => {
    expect(gearDetail(mine())).toBe(
      "You are not signed up. A leader can let you in anyway."
    );
  });

  test("never verified: verify first, or ask a leader", () => {
    expect(gearDetail(mine({ verified: false, score: null }))).toBe(
      "Verify with Battle.net to have it read, or ask a leader."
    );
  });

  test("once asked: the leaders know", () => {
    expect(gearDetail(mine({ asked: true }))).toBe(
      "You asked to join. A leader can let you in."
    );
  });
});
