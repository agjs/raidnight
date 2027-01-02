import { describe, expect, test } from "bun:test";
import {
  missingFrom,
  missingWords,
  shortageOf,
} from "../../../src/lib/shortage/shortage";

const boss = (name: string) => ({
  name,
  needs: { tank: 2, healer: 2, damage: 6 },
});

const full = { tank: 2, healer: 2, damage: 6 };

describe("shortageOf", () => {
  test("a full line-up is not short", () => {
    expect(shortageOf(10, [boss("A"), boss("B")], [full, full], 10).level).toBe(
      "none"
    );
  });
  test("an open damage place with most of the raid there is playable", () => {
    const s = shortageOf(
      10,
      [boss("A"), boss("B")],
      [full, { ...full, damage: 5 }],
      10
    );

    expect(s.level).toBe("playable");
    expect(s.summary).toBe("1 damage player short on B");
  });
  test("an open tank or healer place on any boss is critical", () => {
    const s = shortageOf(
      10,
      [boss("A"), boss("B")],
      [
        { ...full, healer: 1 },
        { ...full, healer: 1 },
      ],
      9
    );

    expect(s.level).toBe("critical");
    expect(s.summary).toBe("1 healer short on every boss");
  });
  test("fewer than four in five places filled is critical even with tanks and healers", () => {
    const s = shortageOf(10, [boss("A")], [{ ...full, damage: 3 }], 7);

    expect(s.level).toBe("critical");
    expect(s.summary).toBe("3 of 10 places still open");
  });
});

describe("what a raid is missing", () => {
  test("each group once, with the most any boss misses", () => {
    const { open } = shortageOf(
      10,
      [boss("A"), boss("B")],
      [
        { ...full, healer: 1 },
        { ...full, tank: 1, healer: 0 },
      ],
      10
    );
    const missing = missingFrom(open);

    expect(missing).toEqual([
      { group: "tank", count: 1 },
      { group: "healer", count: 2 },
    ]);
    expect(missingWords(missing)).toBe("1 tank and 2 healers");
    expect(missingFrom([])).toEqual([]);
  });
});
