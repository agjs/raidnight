import { describe, expect, test } from "bun:test";
import { requireAt } from "../../../src/lib/collections/require";
import { partyGroups } from "../../../src/lib/groups/groups";
import { must } from "../../helpers/must";

describe("in-game parties", () => {
  test("ten players make two parties of five, one healer in each", () => {
    const playing = [
      { id: "1", role: "tank" as const },
      { id: "2", role: "tank" as const },
      { id: "3", role: "healer" as const },
      { id: "4", role: "healer" as const },
      { id: "5", role: "melee" as const },
      { id: "6", role: "melee" as const },
      { id: "7", role: "melee" as const },
      { id: "8", role: "ranged" as const },
      { id: "9", role: "ranged" as const },
      { id: "10", role: "ranged" as const },
    ];
    const parties = partyGroups(playing);

    expect(parties).toHaveLength(2);
    expect(parties.map((p) => p.members.length)).toEqual([5, 5]);

    for (const party of parties) {
      const healers = party.members.filter((id) => id === "3" || id === "4");

      expect(healers).toHaveLength(1);
    }

    expect(must(parties[0], "parties[0]").reason).toContain("tank");
  });

  test("every player is in exactly one party", () => {
    const roleCycle = ["tank", "healer", "melee", "ranged"] as const;
    const playing = Array.from({ length: 13 }, (_, i) => ({
      id: String(i + 1),
      role: requireAt(roleCycle, i % 4, "a role"),
    }));
    const all = partyGroups(playing)
      .flatMap((p) => p.members)
      .sort();

    expect(all).toEqual(playing.map((p) => p.id).sort());
  });

  test("nobody playing means no parties", () => {
    expect(partyGroups([])).toEqual([]);
  });

  test("a leader's group choice is kept, and the others fill the rest", () => {
    const playing = [
      { id: "1", role: "tank" as const },
      { id: "2", role: "healer" as const },
      { id: "3", role: "healer" as const },
      { id: "4", role: "melee" as const },
      { id: "5", role: "melee" as const },
      { id: "6", role: "ranged" as const },
      { id: "7", role: "ranged" as const },
      { id: "8", role: "ranged" as const },
      { id: "9", role: "ranged" as const },
      { id: "10", role: "ranged" as const },
    ];
    const parties = partyGroups(playing, new Map([["5", 2]]));

    expect(parties.find((p) => p.members.includes("5"))?.number).toBe(2);
    expect(parties.flatMap((p) => p.members).sort()).toEqual(
      playing.map((p) => p.id).sort()
    );
  });

  test("a pinned group that does not exist is ignored", () => {
    const playing = [
      { id: "1", role: "tank" as const },
      { id: "2", role: "healer" as const },
    ];
    const parties = partyGroups(playing, new Map([["2", 4]]));

    expect(parties).toHaveLength(1);
    expect(must(parties[0], "parties[0]").members.sort()).toEqual(
      [1, 2].map(String)
    );
  });
});

test("a group lists its members in the same order whether they were placed or pinned there", () => {
  const playing = [
    { id: "a", role: "tank" as const },
    { id: "b", role: "healer" as const },
    { id: "c", role: "melee" as const },
    { id: "d", role: "ranged" as const },
    { id: "e", role: "healer" as const },
    { id: "f", role: "melee" as const },
  ];
  const placed = partyGroups(playing);
  const pinned = partyGroups(
    playing,
    new Map(placed.flatMap((g) => g.members.map((id) => [id, g.number])))
  );

  expect(pinned.map((g) => g.members)).toEqual(placed.map((g) => g.members));
});

describe("groups by what a class brings to its party", () => {
  const p = (
    id: string,
    role: "tank" | "healer" | "melee" | "ranged",
    cls: string
  ) => ({ id, role, cls });
  // 20 players: 2 tanks, 4 healers, 7 melee (2 enhancement shamans), 2 hunters, 5 casters (1 moonkin)
  const raid = [
    p("t1", "tank", "Warrior"),
    p("t2", "tank", "Druid"),
    p("h1", "healer", "Priest"),
    p("h2", "healer", "Paladin"),
    p("h3", "healer", "Shaman"),
    p("h4", "healer", "Druid"),
    p("m1", "melee", "Rogue"),
    p("m2", "melee", "Rogue"),
    p("m3", "melee", "Warrior"),
    p("m4", "melee", "Shaman"),
    p("m5", "melee", "Shaman"),
    p("m6", "melee", "Rogue"),
    p("m7", "melee", "Paladin"),
    p("r1", "ranged", "Hunter"),
    p("r2", "ranged", "Hunter"),
    p("c1", "ranged", "Mage"),
    p("c2", "ranged", "Mage"),
    p("c3", "ranged", "Warlock"),
    p("c4", "ranged", "Druid"),
    p("c5", "ranged", "Priest"),
  ];
  const parties = partyGroups(raid);
  const partyOf = (id: string) =>
    must(
      parties.find((g) => g.members.includes(id)),
      `the party of ${id}`
    );

  test("everyone is seated once, five to a party, one healer in each", () => {
    expect(parties.flatMap((g) => g.members).sort()).toEqual(
      raid.map((x) => x.id).sort()
    );
    expect(parties.map((g) => g.members.length)).toEqual([5, 5, 5, 5]);

    for (const g of parties) {
      expect(g.members.filter((id) => id.startsWith("h"))).toHaveLength(1);
    }
  });

  test("two shamans with Windfury sit in two different parties, each with melee", () => {
    expect(partyOf("m4").number).not.toBe(partyOf("m5").number);

    for (const id of ["m4", "m5"]) {
      const mates = partyOf(id).members.filter(
        (m) => m !== id && (m.startsWith("m") || m.startsWith("t"))
      );

      expect(mates.length).toBeGreaterThanOrEqual(2);
    }
  });

  test("casters sit together, and the shaman healer sits with them", () => {
    // four places beside the healer: four of the five casters fill one party, the moonkin among them
    expect(
      partyOf("c4").members.filter((id) => id.startsWith("c"))
    ).toHaveLength(4);
    expect(partyOf("h3").number).toBe(partyOf("c4").number);
  });

  test("the reason names what the party gets", () => {
    expect(partyOf("m4").reason).toContain("Windfury Totem");
    expect(partyOf("c4").reason).toContain("Moonkin Aura");
  });

  test("the same players always give the same parties, in any order", () => {
    const again = partyGroups([...raid].reverse());

    expect(again).toEqual(parties);
  });

  test("a leader's choice still wins over the suggestion", () => {
    const pinned = partyGroups(raid, new Map([["m4", 4]]));

    expect(pinned.find((g) => g.members.includes("m4"))?.number).toBe(4);
    expect(pinned.every((g) => g.members.length <= 5)).toBe(true);
    expect(pinned.flatMap((g) => g.members).sort()).toEqual(
      raid.map((x) => x.id).sort()
    );
  });

  test("forty players fill eight parties of five", () => {
    const forty = Array.from({ length: 40 }, (_, i) =>
      p(
        `p${String(i).padStart(2, "0")}`,
        must(
          (
            [
              "tank",
              "healer",
              "melee",
              "ranged",
              "melee",
              "ranged",
              "healer",
              "melee",
            ] as const
          )[i % 8],
          '(\n          [\n            "tank",\n            "healer",\n            "melee",\n            "ranged",\n            "melee",\n            "ranged",\n            "healer",\n            "melee",\n          ] as const\n        )[i % 8]'
        ),
        must(
          [
            "Warrior",
            "Shaman",
            "Rogue",
            "Mage",
            "Shaman",
            "Hunter",
            "Priest",
            "Druid",
          ][i % 8],
          '[\n          "Warrior",\n          "Shaman",\n          "Rogue",\n          "Mage",\n          "Shaman",\n          "Hunter",\n          "Priest",\n          "Druid",\n        ][i % 8]'
        )
      )
    );
    const eight = partyGroups(forty);

    expect(eight.map((g) => g.members.length)).toEqual([
      5, 5, 5, 5, 5, 5, 5, 5,
    ]);
    expect(eight.flatMap((g) => g.members).sort()).toEqual(
      forty.map((x) => x.id).sort()
    );
  });
});
