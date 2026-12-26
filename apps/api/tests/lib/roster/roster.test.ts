import { describe, expect, test } from "bun:test";
import { ROLES } from "../../../src/lib/roles/roles.constants";
import { type Role } from "../../../src/lib/roles/roles.types";
import {
  changesBetween,
  planRoster,
  sitQuotas,
} from "../../../src/lib/roster/roster";
import {
  type IPlayerIn,
  type Slot,
} from "../../../src/lib/roster/roster.types";
import { must } from "../../helpers/must";

let nextId = 1;

function player(
  main: Role,
  score: number,
  extra: Partial<IPlayerIn> = {}
): IPlayerIn {
  const id = String(nextId++);

  return {
    id,
    name: `P${id}`,
    main,
    second: null,
    canSwitch: false,
    score,
    pinned: null,
    explicitProtect: null,
    reservedBosses: [],
    ...extra,
  };
}

// 10-player raid line-up: 2 tanks, 3 healers, 5 damage
const FIRST_BOSS = "r.bosses[0]";
const needs = { tank: 2, healer: 3, damage: 5 };

const boss = (name: string, n = needs) => ({ name, needs: n });

const fill = (
  sizes: { tank: number; healer: number; melee: number; ranged: number },
  startScore = 100
) => {
  const out: IPlayerIn[] = [];
  let s = startScore;

  for (const role of ROLES) {
    for (let i = 0; i < sizes[role]; i++) {
      out.push(player(role, s--));
    }
  }

  return out;
};

const sitCount = (r: ReturnType<typeof planRoster>) => {
  const counts = new Map<string, number>();

  for (const b of r.bosses) {
    for (const s of b.sitting) {
      counts.set(s.id, (counts.get(s.id) ?? 0) + 1);
    }
  }

  return counts;
};

describe("who is in", () => {
  test("everyone plays when signups fit the raid", () => {
    const players = fill({ tank: 2, healer: 3, melee: 3, ranged: 2 }); // 10 signed for 10 spots
    const r = planRoster({
      size: 10,
      overflow: 0.3,
      players,
      bosses: [boss("A")],
    });

    expect(r.inRaid).toHaveLength(10);
    expect(r.benched).toEqual([]);
    expect(must(r.bosses[0], FIRST_BOSS).sitting).toEqual([]);
  });

  test("up to 30% over is allowed with nobody benched", () => {
    const players = fill({ tank: 2, healer: 4, melee: 4, ranged: 3 }); // 13 for 10
    const r = planRoster({
      size: 10,
      overflow: 0.3,
      players,
      bosses: [boss("A")],
    });

    expect(r.inRaid).toHaveLength(13);
    expect(r.benched).toEqual([]);
  });

  test("past 30% the lowest scores are benched", () => {
    const players = fill({ tank: 2, healer: 4, melee: 5, ranged: 4 }); // 15 for 10, capacity 13
    const r = planRoster({
      size: 10,
      overflow: 0.3,
      players,
      bosses: [boss("A")],
    });

    expect(r.inRaid).toHaveLength(13);
    expect(r.benched).toHaveLength(2);
    const lowest = [...players]
      .sort((a, b) => a.score - b.score)
      .slice(0, 2)
      .map((p) => p.id)
      .sort();

    expect([...r.benched].sort()).toEqual(lowest);
  });

  test("pinned out is never in; pinned in is in even with a low score", () => {
    const players = fill({ tank: 2, healer: 3, melee: 5, ranged: 3 });
    const out = must(
      players.find((p) => p.main === "melee"),
      "a melee player"
    );

    out.pinned = "out";
    const low = players[players.length - 1];

    must(low, "low").pinned = "in";
    must(low, "low").score = -50;
    const r = planRoster({
      size: 10,
      overflow: 0.3,
      players,
      bosses: [boss("A")],
    });

    expect(r.inRaid).not.toContain(out.id);
    expect(r.inRaid).toContain(must(low, "low").id);
  });
});

describe("sit-outs", () => {
  test("each boss has exactly the surplus sitting, and lineups fill the needs", () => {
    const players = fill({ tank: 2, healer: 4, melee: 4, ranged: 3 }); // 13 in, 3 sit each boss
    const r = planRoster({
      size: 10,
      overflow: 0.3,
      players,
      bosses: [boss("A"), boss("B")],
    });

    for (const b of r.bosses) {
      expect(b.sitting).toHaveLength(3);
      const playing = Object.values(b.lineup).filter((s) => s !== "out");

      expect(playing).toHaveLength(10);
      expect(b.shortages).toEqual([]);
    }
  });

  test("with equal scores, sit-outs spread evenly", () => {
    const players = fill({ tank: 2, healer: 4, melee: 4, ranged: 3 }, 50).map(
      (p) => ({ ...p, score: 1 })
    );
    const r = planRoster({
      size: 10,
      overflow: 0.3,
      players,
      bosses: Array.from({ length: 9 }, (_, i) => boss(`B${i}`)),
    });
    const counts = [...sitCount(r).values()];

    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(27);
  });

  test("lower scores sit more over the raid", () => {
    const players = fill({ tank: 2, healer: 4, melee: 4, ranged: 3 });
    const bosses = Array.from({ length: 9 }, (_, i) => boss(`B${i}`));
    const r = planRoster({ size: 10, overflow: 0.3, players, bosses });
    const byScore = [...players].sort((a, b) => b.score - a.score);
    const top = byScore
      .slice(0, 6)
      .reduce((t, p) => t + (sitCount(r).get(p.id) ?? 0), 0);
    const bottom = byScore
      .slice(7)
      .reduce((t, p) => t + (sitCount(r).get(p.id) ?? 0), 0);

    expect(bottom).toBeGreaterThan(top);
  });

  test("quotas add up to the total sit-outs", () => {
    const ordered = ["1", "2", "3", "4", "5", "6", "7"].map((id, i) => ({
      id,
      score: i,
    }));
    const q = sitQuotas(ordered, 10);

    expect([...q.values()].reduce((a, b) => a + b, 0)).toBe(10);
    expect(must(q.get("1"), "quota of player 1")).toBeGreaterThanOrEqual(
      must(q.get("7"), "quota of player 7")
    );
    expect(sitQuotas([], 5).size).toBe(0);
    expect([...sitQuotas(ordered, 0).values()].every((x) => x === 0)).toBe(
      true
    );
  });

  test("a player who protects a boss does not sit it", () => {
    const players = fill({ tank: 2, healer: 4, melee: 4, ranged: 3 });
    const protectedOne = must(
      players.find((p) => p.main === "melee"),
      "a melee player"
    );

    protectedOne.explicitProtect = 0;
    const r = planRoster({
      size: 10,
      overflow: 0.3,
      players,
      bosses: [boss("A"), boss("B")],
    });

    expect(
      must(r.bosses[0], FIRST_BOSS).sitting.map((s) => s.id)
    ).not.toContain(protectedOne.id);
    expect(
      must(r.bosses[0], FIRST_BOSS).sitting.every((s) => s.rule === "quota")
    ).toBe(true);
  });

  test("a reserve on a boss protects that boss too", () => {
    const players = fill({ tank: 2, healer: 4, melee: 4, ranged: 3 });
    const reserved = must(
      players.find((p) => p.main === "ranged"),
      "a ranged player"
    );

    reserved.reservedBosses = [1];
    const r = planRoster({
      size: 10,
      overflow: 0.3,
      players,
      bosses: [boss("A"), boss("B")],
    });

    expect(
      must(r.bosses[1], "r.bosses[1]").sitting.map((s) => s.id)
    ).not.toContain(reserved.id);
  });

  test("when protection cannot be kept, the override is recorded", () => {
    // 3 damage players, all protecting boss 0, but only 2 damage needed → one must sit
    const players = [
      player("tank", 5),
      player("tank", 4),
      player("healer", 3),
      player("healer", 2),
      player("healer", 1),
      player("melee", 9, { explicitProtect: 0 }),
      player("melee", 8, { explicitProtect: 0 }),
      player("ranged", 7, { explicitProtect: 0 }),
    ];
    const r = planRoster({
      size: 5,
      overflow: 0.3,
      players,
      bosses: [{ name: "A", needs: { tank: 2, healer: 3, damage: 2 } }],
    });

    expect(must(r.bosses[0], FIRST_BOSS).sitting).toHaveLength(1);
    expect(
      must(must(r.bosses[0], FIRST_BOSS).sitting[0], "r.bosses[0].sitting[0]")
        .rule
    ).toBe("protection-overridden");
  });
});

describe("role switches", () => {
  test("a short tank group takes a dual-spec healer who may switch, from a group with spare healers", () => {
    const dual = player("healer", 1, { second: "tank", canSwitch: true });
    const players = [
      player("tank", 9),
      dual,
      player("healer", 5),
      player("healer", 4),
      player("healer", 3.5),
      player("melee", 6),
      player("melee", 6.5),
      player("melee", 8),
      player("melee", 7),
      player("ranged", 2),
      player("ranged", 3),
    ];
    const r = planRoster({
      size: 10,
      overflow: 0.3,
      players,
      bosses: [{ name: "A", needs: { tank: 2, healer: 3, damage: 5 } }],
    });
    const b = r.bosses[0];

    expect(must(b, "b").switches).toEqual([
      { id: dual.id, from: "healer", to: "tank" },
    ]);
    expect(must(b, "b").lineup[dual.id]).toBe("tank");
    expect(must(b, "b").shortages).toEqual([]);
    expect(must(b, "b").sitting).toHaveLength(1);
    expect(must(must(b, "b").sitting[0], "b.sitting[0]").group).toBe("damage");
  });

  test("without canSwitch the shortage is reported", () => {
    const players = [
      player("tank", 9),
      player("healer", 1, { second: "tank", canSwitch: false }),
      player("healer", 5),
      player("healer", 4),
      player("healer", 3.5),
      player("melee", 6),
      player("melee", 6.5),
      player("ranged", 3),
      player("ranged", 2),
      player("melee", 8),
      player("melee", 7),
    ];
    const r = planRoster({
      size: 10,
      overflow: 0.3,
      players,
      bosses: [{ name: "A", needs: { tank: 2, healer: 3, damage: 5 } }],
    });

    expect(must(r.bosses[0], FIRST_BOSS).switches).toEqual([]);
    expect(must(r.bosses[0], FIRST_BOSS).shortages).toEqual([
      { group: "tank", short: 1 },
    ]);
  });
});

describe("determinism and checks", () => {
  test("same input, same output", () => {
    const make = () => {
      nextId = 1;

      return fill({ tank: 2, healer: 4, melee: 5, ranged: 4 });
    };

    const a = planRoster({
      size: 10,
      overflow: 0.3,
      players: make(),
      bosses: [boss("A"), boss("B")],
    });
    const b = planRoster({
      size: 10,
      overflow: 0.3,
      players: make(),
      bosses: [boss("A"), boss("B")],
    });

    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  test("bad input is refused", () => {
    expect(() =>
      planRoster({ size: 0, overflow: 0.3, players: [], bosses: [boss("A")] })
    ).toThrow("size");
    expect(() =>
      planRoster({ size: 10, overflow: 0.3, players: [], bosses: [] })
    ).toThrow("boss");
    const dup = player("tank", 1);

    expect(() =>
      planRoster({
        size: 10,
        overflow: 0.3,
        players: [dup, { ...dup }],
        bosses: [boss("A")],
      })
    ).toThrow("unique");
    expect(() =>
      planRoster({
        size: 10,
        overflow: 0.3,
        players: [player("tank", 1, { explicitProtect: 3 })],
        bosses: [boss("A")],
      })
    ).toThrow("protected");
  });

  test("changes between bosses name who came in, went out or switched group", () => {
    const names = new Map([
      ["1", "Ann"],
      ["2", "Ben"],
      ["3", "Cy"],
      ["4", "Di"],
    ]);
    const prev: Record<string, Slot> = {
      "1": "tank",
      "2": "out",
      "3": "melee",
      "4": "healer",
    };
    const next: Record<string, Slot> = {
      "1": "out",
      "2": "healer",
      "3": "ranged",
      "4": "tank",
    };

    expect(changesBetween(prev, next, names)).toEqual([
      { id: "1", name: "Ann", kind: "out", from: "tank" },
      { id: "2", name: "Ben", kind: "in", to: "healer" },
      { id: "4", name: "Di", kind: "switch", from: "healer", to: "tank" },
    ]);
    expect(changesBetween(null, next, names)).toEqual([]);
  });
});
