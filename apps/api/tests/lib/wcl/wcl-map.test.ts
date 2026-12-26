import { describe, expect, test } from "bun:test";
import { IntegrationError } from "../../../src/clients/http/integration-errors";
import {
  attendedFromActors,
  bossResults,
  codeFromInput,
  logsFactor,
  matchBoss,
  matchCharacter,
  parseRankings,
  parseRecentReports,
  parseReportSummary,
  pickReport,
} from "../../../src/lib/wcl/wcl-map";
import {
  type IBossRef,
  type IRosterChar,
} from "../../../src/lib/wcl/wcl-map.types";

const roster: IRosterChar[] = [
  { id: "1", firstName: "Brakk", surname: "Ironbeard" },
  { id: "2", firstName: "Vexa", surname: "Nightfall" },
  { id: "3", firstName: "Vexa", surname: "Dawnseeker" }, // a second Vexa: first name alone is ambiguous
];

const bosses: IBossRef[] = [
  { id: 10, name: "Chillhowl", aliases: ["Deepscar Matriarch"] },
  { id: 11, name: "Elder Tangleclaw", aliases: [] },
];

const report = {
  code: "AbC123xyz456",
  title: "Barrow night",
  startTime: 1_000_000,
  endTime: 1_000_000 + 3 * 3600_000,
  fights: [
    {
      id: 1,
      encounterID: 501,
      name: "Chillhowl",
      kill: true,
      startTime: 0,
      endTime: 1,
      fightPercentage: 0,
    },
    {
      id: 2,
      encounterID: 502,
      name: "Deepscar Matriarch",
      kill: false,
      startTime: 0,
      endTime: 1,
      fightPercentage: 22.5,
    },
    { id: 3, encounterID: 0, name: "Trash", kill: false }, // trash has no encounter: ignored
    { id: 4, encounterID: 503, name: "Lord of Nothing", kill: false },
  ],
  masterData: {
    actors: [
      { id: 1, name: "Brakk", type: "Warrior" },
      { id: 2, name: "Vexa Nightfall", type: "Mage" },
      { id: 3, name: "Stranger" },
    ],
  },
};

describe("Warcraft Logs report summary", () => {
  test("fights with an encounter and players are read; trash is ignored", () => {
    const s = parseReportSummary(report);

    expect(s.code).toBe("AbC123xyz456");
    expect(s.fights.map((f) => f.name)).toEqual([
      "Chillhowl",
      "Deepscar Matriarch",
      "Lord of Nothing",
    ]);
    expect(s.actors.map((a) => a.name)).toEqual([
      "Brakk",
      "Vexa Nightfall",
      "Stranger",
    ]);
  });

  test("a null report is not found", () => {
    try {
      parseReportSummary({ code: null });

      throw new Error("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(IntegrationError);
      expect(err instanceof IntegrationError ? err.kind : undefined).toBe(
        "not_found"
      );
    }
  });
});

describe("names and bosses", () => {
  test("a character is found by first name, 'first surname' or 'first-surname'", () => {
    expect(matchCharacter("Brakk", roster)).toBe("1");
    expect(matchCharacter("brakk ironbeard", roster)).toBe("1");
    expect(matchCharacter("Brakk-Ironbeard", roster)).toBe("1");
    expect(matchCharacter("Vexa Nightfall", roster)).toBe("2");
  });

  test("an ambiguous first name matches nobody rather than the wrong person", () => {
    expect(matchCharacter("Vexa", roster)).toBeNull();
    expect(matchCharacter("Stranger", roster)).toBeNull();
  });

  test("bosses match by name or alias, ignoring case; unknown encounters match nothing", () => {
    expect(matchBoss("chillhowl", bosses)).toBe(10);
    expect(matchBoss("Deepscar Matriarch", bosses)).toBe(10);
    expect(matchBoss("Lord of Nothing", bosses)).toBeNull();
  });

  test("players in the log that are on the roster are the attendees", () => {
    expect(
      [...attendedFromActors(parseReportSummary(report).actors, roster)].sort()
    ).toEqual(["1", "2"]);
  });
});

describe("rankings", () => {
  const rankings = {
    data: [
      {
        encounter: { id: 501, name: "Chillhowl" },
        roles: {
          dps: {
            characters: [
              { name: "Brakk", rankPercent: 80.4, amount: 5123.6 },
              { name: "Stranger", rankPercent: 5 },
            ],
          },
          tanks: { characters: [] },
        },
      },
      {
        encounter: { id: 999, name: "Nobody's Boss" },
        roles: { dps: { characters: [{ name: "Brakk", rankPercent: 40 }] } },
      },
      { encounter: { name: "no id" } },
    ],
  };

  test("the per-encounter characters are read from the assumed shape", () => {
    const rows = parseRankings(rankings);

    expect(rows.map((r) => `${r.encounterName}/${r.name}`)).toEqual([
      "Chillhowl/Brakk",
      "Chillhowl/Stranger",
      "Nobody's Boss/Brakk",
    ]);
    expect(parseRankings({ nothing: 1 })).toEqual([]);
  });

  test("results for roster members only, boss matched, kill from the fight; unmatched things are reported", () => {
    const summary = parseReportSummary(report);
    const out = bossResults(summary, parseRankings(rankings), bosses, roster);

    expect(out.rows).toEqual([
      { bossId: 10, characterId: "1", kill: true, rankPercent: 80, dps: 5124 },
    ]);
    expect(out.unmatchedEncounters).toEqual([
      "Lord of Nothing",
      "Nobody's Boss",
    ]);
    expect(out.unmatchedNames).toEqual(["Stranger"]);
  });

  test("the logs factor is the average rank as 0 to 1; no results is 0", () => {
    expect(logsFactor([])).toBe(0);
    expect(logsFactor([80, 60])).toBeCloseTo(0.7);
    expect(logsFactor([150])).toBe(1);
  });
});

describe("finding the report for a raid", () => {
  const start = 1_000_000;
  const end = start + 3 * 3600_000;

  test("exactly one report overlapping the raid window is the answer", () => {
    const hit = {
      code: "AAAAAAAA1",
      startTime: start + 600_000,
      endTime: start + 3_000_000,
    };
    const other = {
      code: "BBBBBBBB2",
      startTime: start - 10 * 86400_000,
      endTime: start - 10 * 86400_000 + 3600_000,
    };

    expect(pickReport([hit, other], start, end)).toEqual({ code: "AAAAAAAA1" });
  });

  test("two different reports fitting the window are ambiguous, not guessed; none is null", () => {
    const a = { code: "AAAAAAAA1", startTime: start, endTime: start + 1000 };
    const b = {
      code: "BBBBBBBB2",
      startTime: start + 5,
      endTime: start + 2000,
    };

    expect(pickReport([a, b], start, end)).toEqual({
      ambiguous: ["AAAAAAAA1", "BBBBBBBB2"],
    });
    expect(pickReport([], start, end)).toBeNull();
  });

  test("the same report seen through two characters counts once", () => {
    const a = { code: "AAAAAAAA1", startTime: start, endTime: start + 1000 };

    expect(pickReport([a, { ...a }], start, end)).toEqual({
      code: "AAAAAAAA1",
    });
  });

  test("recent reports are read from the character's response; a bad shape gives none", () => {
    expect(
      parseRecentReports({
        recentReports: {
          data: [{ code: "AAAAAAAA1", startTime: 1, endTime: 2 }, { code: 5 }],
        },
      })
    ).toEqual([{ code: "AAAAAAAA1", startTime: 1, endTime: 2 }]);
    expect(parseRecentReports(null)).toEqual([]);
  });
});

describe("codes", () => {
  test("a bare code or a pasted link both give the code; junk gives null", () => {
    expect(codeFromInput("  AbC123xyz456 ")).toBe("AbC123xyz456");
    expect(
      codeFromInput(
        "https://forever.warcraftlogs.com/reports/AbC123xyz456#fight=3"
      )
    ).toBe("AbC123xyz456");
    expect(codeFromInput("ab")).toBeNull();
    expect(codeFromInput("not a code!!")).toBeNull();
  });
});
