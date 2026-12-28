import { describe, expect, test } from "bun:test";

import { gearInTheWay } from "@/lib/raid/Raid.gear.utils";
import type { IMyGear } from "@/lib/raid/Raid.types";

const bar = {
  name: "Raid-geared",
  score: 900,
  about: "Mostly epics, item level 66 and up"
};

const mine = (over: Partial<IMyGear> = {}): IMyGear => ({
  name: "Quill",
  score: 801,
  itemLevel: 62.1,
  verified: true,
  verdict: "below",
  letIn: false,
  asked: false,
  ...over
});

describe("gearInTheWay", () => {
  test("under the bar, or not measured: the bar stands in the way", () => {
    expect(gearInTheWay({ gear: { bar, mine: mine(), below: [] } })).toEqual({
      bar,
      mine: mine()
    });
    expect(
      gearInTheWay({
        gear: { bar, mine: mine({ verdict: "unmeasured" }), below: [] }
      })
    ).not.toBeNull();
  });

  test("enough gear, let in by a leader, no bar or no character: nothing is in the way", () => {
    expect(
      gearInTheWay({ gear: { bar, mine: mine({ verdict: "ok" }), below: [] } })
    ).toBeNull();
    expect(
      gearInTheWay({ gear: { bar, mine: mine({ letIn: true }), below: [] } })
    ).toBeNull();
    expect(
      gearInTheWay({ gear: { bar: null, mine: null, below: [] } })
    ).toBeNull();
    expect(gearInTheWay({ gear: { bar, mine: null, below: [] } })).toBeNull();
    expect(gearInTheWay({})).toBeNull();
  });
});
