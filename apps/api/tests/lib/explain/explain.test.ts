import { describe, expect, test } from "bun:test";
import { explainRoster } from "../../../src/lib/explain/explain";
import { type IStoredRoster } from "../../../src/lib/explain/explain.types";
import { signedSentence } from "../../../src/lib/roster/roster";
import { must } from "../../helpers/must";

// A small stored roster: 4 players for 2 spots would be over; here 3 play and 1 is benched, one boss sits Quill.
const rec: IStoredRoster = {
  kind: "roster",
  size: 2,
  capacity: 2,
  overflowPct: 30,
  signed: 4,
  playing: 3,
  benched: 1,
  rules: [],
  candidates: [
    {
      id: "1",
      name: "Vexa",
      score: 4.5,
      main: "tank",
      pinned: null,
      outcome: "in",
    },
    {
      id: "2",
      name: "Quill",
      score: 2,
      main: "ranged",
      pinned: null,
      outcome: "in",
    },
    {
      id: "3",
      name: "Korrin",
      score: 3.1,
      main: "healer",
      pinned: null,
      outcome: "in",
    },
    {
      id: "4",
      name: "Hollow",
      score: 1.2,
      main: "melee",
      pinned: null,
      outcome: "benched",
    },
  ],
  quotas: { "1": 0, "2": 1, "3": 0, "4": 0 },
  bosses: [
    { index: 0, name: "Chillhowl", sitting: ["2"] },
    { index: 1, name: "Elder Tangleclaw", sitting: [] },
  ],
  priorities: {
    weights: { waited: 5, attendance: 5 },
    longestWaitSpots: 0,
    longestWaitPinned: [],
  },
  factors: {
    "1": { benched: 0, attended: 10, of: 10, roleShort: false },
    "2": { benched: 1, attended: 1, of: 3, roleShort: false },
    "3": { benched: 0, attended: 9, of: 10, roleShort: false },
    "4": { benched: 2, attended: 4, of: 8, roleShort: false },
  },
  names: { "1": "Vexa", "2": "Quill", "3": "Korrin", "4": "Hollow" },
};

describe("signedSentence: the one wording for how full a raid is", () => {
  test("before a roster, the players counted in", () => {
    expect(
      signedSentence({ size: 10, signed: 29, playing: null, benched: 0 })
    ).toBe("29 signed for 10 spots");
  });
  test("past the size, players swap between bosses and the bench is named", () => {
    expect(
      signedSentence({ size: 10, signed: 29, playing: 12, benched: 17 })
    ).toBe("12 play and swap between bosses, 17 on the bench");
  });
  test("within the size nobody swaps", () => {
    expect(
      signedSentence({ size: 10, signed: 10, playing: 10, benched: 0 })
    ).toBe("10 of 10 spots filled");
  });
});

describe("explainRoster: the answer comes only from the stored record, and names the others", () => {
  test("a benched player is told the cut-off and who was lowest in", () => {
    const e = must(
      explainRoster(rec, "4", "The Barrow Deeps"),
      "the explanation"
    );

    expect(e.title).toBe("Benched for The Barrow Deeps");
    expect(e.paragraphs.join(" ")).toContain(
      "3 play and swap between bosses, 1 on the bench"
    );
    expect(e.paragraphs.join(" ")).toContain("Quill");
    expect(e.numbers.find((n) => n.label === "Score")?.value).toBe("1.20");
  });

  test("a player who sat out names the players with fewer sit-outs and their attendance", () => {
    const e = must(
      explainRoster(rec, "2", "The Barrow Deeps"),
      "the explanation"
    );

    expect(e.title).toBe("Sits out 1 of 2 bosses in The Barrow Deeps");
    const text = e.paragraphs.join(" ");

    expect(text).toContain("your quota was 1");
    expect(text).toContain("Vexa (sat out 0 of 2, attended 10 of 10)");
    expect(e.numbers).toContainEqual({ label: "Attended", value: "1 of 3" });
  });

  test("up to three sit-outs get a line each; more are counted by reason", () => {
    const sit = {
      id: "2",
      group: "damage" as const,
      rule: "quota" as const,
      quotaLeft: 2,
      score: 2,
    };
    const long = (count: number): IStoredRoster => ({
      ...rec,
      bosses: Array.from({ length: 6 }, (_, index) => ({
        index,
        name: `Boss ${index + 1}`,
        sitting: index < count ? ["2"] : [],
        sits: index < count ? [sit] : [],
      })),
    });
    const three = must(explainRoster(long(3), "2", "Hyjal Summit"), "three");

    expect(
      three.paragraphs.filter((line) => line.startsWith("Boss "))
    ).toHaveLength(3);

    const five = must(explainRoster(long(5), "2", "Hyjal Summit"), "five");

    expect(five.paragraphs.some((line) => line.startsWith("Boss "))).toBe(
      false
    );
    expect(five.paragraphs).toContain(
      "5 bosses: there were more damage players than places, and it was your turn each time."
    );
  });

  test("someone who is not on the roster has no explanation", () => {
    expect(explainRoster(rec, "99", "The Barrow Deeps")).toBeNull();
  });

  test("on a later night, a player who was there the night before reads that their place came first", () => {
    const later: IStoredRoster = {
      ...rec,
      candidates: rec.candidates.map((candidate) =>
        candidate.id === "1" ? { ...candidate, pinned: "in" } : candidate
      ),
      priorities: { ...rec.priorities, cameBefore: ["1"] },
    };
    const text = (id: string) =>
      must(
        explainRoster(later, id, "The Barrow Deeps"),
        "the explanation"
      ).paragraphs.join(" ");

    expect(text("1")).toContain(
      "You played the night before, so your place came first."
    );
    expect(text("1")).not.toContain("A leader pinned you in");
    expect(text("3")).not.toContain("the night before");
  });
});
