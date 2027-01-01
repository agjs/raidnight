import { describe, expect, test } from "bun:test";

import type {
  BossSlot,
  IBoss,
  IRaidInfo,
  IRaidPlan
} from "@/lib/raid/Raid.types";

import type { IRaidSealsProps } from "@/features/raid/components/RaidSeals/RaidSeals.types";
import {
  nightOf,
  recordSeals,
  sealsOf
} from "@/features/raid/components/RaidSeals/RaidSeals.utils";

const raid: IRaidInfo = {
  id: "r",
  key: "k",
  name: "Raid",
  size: 2,
  date: "2026-12-27",
  start: "20:00",
  end: null,
  status: "confirmed",
  settled: false,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Lee",
  guideUrl: null,
  requires: []
};

function boss(name: string): IBoss {
  return {
    name,
    guideUrl: null,
    need: { tanks: 1, healers: 1, damage: 1 },
    parties: [],
    buffs: { assignments: [], options: [], duplicates: [], missing: [] },
    changes: []
  };
}

function plan(
  slots: (BossSlot | null)[],
  extra: Partial<IRaidPlan> = {}
): IRaidPlan {
  return {
    raid,
    fillSummary: "",
    bosses: [boss("Ada"), boss("Bru"), boss("Cid"), boss("Dax")],
    players: [
      {
        id: "me",
        name: "Me",
        cls: "Mage",
        role: "ranged",
        isYou: true,
        protectedBoss: null,
        slots
      }
    ],
    bench: [],
    holds: [],
    yourStanding: "free",
    ...extra
  };
}

function props(extra: Partial<IRaidSealsProps> = {}): IRaidSealsProps {
  return {
    plan: plan([]),
    characterName: "Me",
    played: false,
    live: false,
    standing: "in",
    ...extra
  };
}

describe("nightOf", () => {
  test("is null unless signed up and placed", () => {
    expect(nightOf(props({ standing: "ask" }))).toBeNull();
    expect(nightOf(props({ plan: plan([], { players: [] }) }))).toBeNull();
  });

  test("tells a benched player they are on standby", () => {
    const benched = plan([], {
      bench: [{ id: "me", name: "Me", cls: "Mage" }]
    });

    expect(nightOf(props({ plan: benched }))).toBe("You are on standby");
  });

  test("describes the bosses played and sat out", () => {
    expect(nightOf(props())).toBe("You play every boss as ranged");
    expect(nightOf(props({ plan: plan(["out"]) }))).toBe(
      "You sit out Ada, back on Bru"
    );
    expect(
      nightOf(props({ plan: plan(["ranged", "ranged", "out", "out"]) }))
    ).toBe("You sit out Cid and Dax");
    expect(nightOf(props({ plan: plan(["out", "out", "out"]) }))).toBe(
      "You sit out 3 of 4 bosses"
    );
  });
});

describe("sealsOf", () => {
  test("shows time, spots, places and your night", () => {
    const seals = sealsOf(props());

    expect(seals.map((s) => s.key)).toEqual([
      "time",
      "spots",
      "places",
      "night"
    ]);
    expect(seals.map((s) => s.text)).toEqual([
      "Time confirmed",
      "1 of 2 spots filled",
      "Places are not final yet",
      "You play every boss as ranged"
    ]);
  });

  test("words the places and shortage, and counts an overfull raid", () => {
    const full = plan([], {
      raid: {
        ...raid,
        size: 1,
        settles: { date: "2026-12-27", time: "18:00" },
        shortage: {
          level: "critical",
          summary: "short one tank"
        }
      },
      bench: [{ id: "b", name: "Bo", cls: "Rogue" }]
    });
    const seals = sealsOf(props({ plan: full, standing: "out" }));
    const byKey = new Map(seals.map((s) => [s.key, s]));

    expect(byKey.get("spots")?.text).toBe("2 signed up for 1 spots");
    expect(byKey.get("places")?.text).toBe("Places are told Sun 27 Dec, 18:00");
    expect(byKey.get("shortage")).toEqual({
      key: "shortage",
      className: "r",
      text: "Short one tank"
    });
    expect(byKey.get("out")?.text).toBe("You said you can't make it");
  });

  test("open places are said once: the count of a shortage that only counts them is left out", () => {
    const short = plan([], {
      raid: {
        ...raid,
        size: 40,
        shortage: { level: "critical", summary: "39 of 40 places still open" }
      }
    });
    const seals = sealsOf(props({ plan: short }));

    expect(seals.find((s) => s.key === "shortage")).toBeUndefined();
    // the spots line carries the warning the shortage had
    expect(seals.find((s) => s.key === "spots")).toEqual({
      key: "spots",
      className: "r",
      text: "1 of 40 spots filled"
    });
  });

  test("says places are final once settled", () => {
    const settled = plan([], { raid: { ...raid, settled: true } });
    const places = sealsOf(props({ plan: settled })).find(
      (s) => s.key === "places"
    );

    expect(places?.text).toBe("Places are final");
  });

  test("asks an unanswered player, but not after the raid", () => {
    const proposed = plan([], { raid: { ...raid, status: "proposed" } });
    const asked = sealsOf(props({ plan: proposed, standing: "ask" }));

    expect(asked.map((s) => s.key)).toEqual(["time", "spots", "ask"]);
    expect(asked[2]?.text).toBe("It fits your availability. Can you come?");
    expect(
      sealsOf(props({ standing: "ask", played: true })).map((s) => s.key)
    ).toEqual(["time"]);
  });

  test("says signed up when there is no night to describe", () => {
    const seals = sealsOf(
      props({ plan: plan([], { players: [] }), played: false })
    );

    expect(seals.at(-1)?.text).toBe("You are signed up");
    // once the raid is over the record speaks, not the sign-up
    expect(
      sealsOf(props({ plan: plan([], { players: [] }), played: true })).map(
        (seal) => seal.text
      )
    ).toEqual(["Raid over"]);
  });
});

describe("an ended raid", () => {
  const record = { lineUp: 10, played: 9, mine: "attended" };

  test("says it is over, how many played and what happened to the viewer", () => {
    const seals = sealsOf(
      props({ plan: plan([], { record }), played: true, standing: "in" })
    ).map((seal) => seal.text);

    expect(seals).toEqual(["Raid over", "9 of 10 played", "You played"]);
  });

  test("names the line-up until attendance is marked, and nothing for someone who was not in it", () => {
    expect(
      recordSeals(
        plan([], { record: { lineUp: 10, played: null, mine: null } })
      ).map((seal) => seal.text)
    ).toEqual(["10 in the line-up"]);
    expect(recordSeals(plan([]))).toEqual([]);
  });

  test("a raid being played says so in place of the confirmed time", () => {
    const [first] = sealsOf(
      props({
        plan: plan([]),
        live: true
      })
    );

    expect(first?.text).toBe("In progress");
    // nobody is asked whether they can come to a raid that is being played
    expect(
      sealsOf(props({ standing: "ask", live: true })).map((seal) => seal.key)
    ).not.toContain("ask");
  });

  test("a raid with a gear bar says what it needs to everyone, settled for a viewer whose gear is enough", () => {
    const bar = {
      name: "0.5 set or equal",
      score: 780,
      about: "Best dungeon gear, with some epics"
    };
    const mine = {
      name: "Me",
      score: 762,
      itemLevel: 61.4,
      verified: true,
      verdict: "below" as const,
      letIn: false,
      asked: false
    };
    const gearSeal = (gear: IRaidSealsProps["plan"]["gear"], played = false) =>
      sealsOf(props({ plan: plan([], { gear }), played })).find(
        (seal) => seal.key === "gear"
      );

    expect(gearSeal({ bar, mine, below: [] })).toEqual({
      key: "gear",
      className: "",
      text: "Needs: 0.5 set or equal · gear score 780"
    });
    expect(
      gearSeal({ bar, mine: { ...mine, verdict: "ok" }, below: [] })?.className
    ).toBe("g");
    expect(
      gearSeal({ bar, mine: { ...mine, letIn: true }, below: [] })?.className
    ).toBe("g");
    // a player the bar turns away is not asked whether they can come
    expect(
      sealsOf(
        props({
          plan: plan([], { gear: { bar, mine, below: [] } }),
          standing: "ask"
        })
      ).map((seal) => seal.key)
    ).not.toContain("ask");
    // no bar, or a raid that is over: nothing to say
    expect(gearSeal({ bar: null, mine: null, below: [] })).toBeUndefined();
    expect(gearSeal({ bar, mine, below: [] }, true)).toBeUndefined();
  });
});

describe("a later night of a raid", () => {
  test("counts only the bosses left to fight", () => {
    const bosses = ["Ada", "Bru", "Cid", "Dax", "Eli"].map((name, index) => ({
      ...boss(name),
      down: index === 0
    }));
    const night = (slots: (BossSlot | null)[]) =>
      nightOf(props({ plan: plan(slots, { bosses }) }));

    expect(night([null, "out", "out", "out", "ranged"])).toBe(
      "You sit out 3 of 4 bosses"
    );
    expect(night([null, "ranged", "ranged", "ranged", "ranged"])).toContain(
      "You play every boss"
    );
  });
});
