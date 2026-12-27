import { describe, expect, test } from "bun:test";
import { groupPlan, partyGroups } from "../../../src/lib/groups/groups";
import { type IPlaying } from "../../../src/lib/groups/groups.types";
import {
  FORTY,
  player,
  scoreOfSeating,
  TWENTY,
  TWENTY_FIVE,
} from "../../helpers/groups";
import { lanePlacement } from "../../helpers/lane-placement";
import { must } from "../../helpers/must";

const EPSILON = 1e-9;
const SHAMAN = "h-shaman-1";

const partyWith = (playing: readonly IPlaying[], id: string) =>
  must(
    partyGroups(playing).find((party) => party.members.includes(id)),
    `the party of ${id}`
  );

const effectNames = (playing: readonly IPlaying[], id: string): string[] =>
  partyWith(playing, id).effects.map((effect) => effect.name);

describe("in-game parties", () => {
  test("ten players make two full parties", () => {
    const parties = partyGroups(TWENTY.slice(0, 10));

    expect(parties.map((party) => party.members.length)).toEqual([5, 5]);
    expect(parties.map((party) => party.number)).toEqual([1, 2]);
  });

  test("every player is in exactly one party, and a party is full before the next starts", () => {
    const thirteen = FORTY.slice(0, 13);
    const parties = partyGroups(thirteen);

    expect(parties.map((party) => party.members.length)).toEqual([5, 5, 3]);
    expect(parties.flatMap((party) => party.members).sort()).toEqual(
      thirteen.map((entry) => entry.id).sort()
    );
  });

  test("nobody playing means no parties and nothing covered", () => {
    const plan = groupPlan([]);

    expect(plan.parties).toEqual([]);
    expect(plan.raid.covered).toEqual([]);
    expect(plan.score).toBe(0);
  });

  test("players without a class are seated by role alone and bring nothing", () => {
    const playing: IPlaying[] = [
      { id: "1", role: "tank" },
      { id: "2", role: "healer" },
      { id: "3", role: "melee" },
      { id: "4", role: "ranged" },
      { id: "5", role: "melee" },
      { id: "6", role: "ranged" },
    ];
    const plan = groupPlan(playing);

    expect(plan.parties.map((party) => party.members.length)).toEqual([5, 1]);
    expect(plan.parties.flatMap((party) => party.effects)).toEqual([]);
    expect(must(plan.parties[0], "the first party").reason).toContain("tank");
  });

  test("the same players give the same parties, in any order", () => {
    expect(partyGroups([...FORTY].reverse())).toEqual(partyGroups(FORTY));
  });

  test("members are listed tanks first, then melee, ranged and healers", () => {
    for (const party of partyGroups(FORTY)) {
      const letters = party.members.map((id) => id.charAt(0));

      expect(letters).toEqual(
        [...letters].sort(
          (left, right) => "tmrh".indexOf(left) - "tmrh".indexOf(right)
        )
      );
    }
  });

  test("the tanks sit in the first party", () => {
    expect(must(partyGroups(FORTY)[0], "the first party").members).toContain(
      "t-bear"
    );
  });
});

describe("who sits with whom", () => {
  test("a healing shaman sits with healers and runs the mana totems for them", () => {
    const party = partyWith(FORTY, SHAMAN);
    const totem = must(
      party.effects.find((effect) => effect.id === "mana-spring-totem"),
      "Mana Spring in the shaman's party"
    );

    expect(totem.provider).toBe(SHAMAN);
    expect(
      party.members.filter((id) => id.startsWith("h-")).length
    ).toBeGreaterThanOrEqual(3);
    expect(effectNames(FORTY, SHAMAN)).toContain("Mana Tide Totem");
  });

  test("a Shadow priest sits with the healers whose mana comes from Spirit", () => {
    for (const id of ["r-shadow-1", "r-shadow-2"]) {
      const inspiration = must(
        partyWith(FORTY, id).effects.find(
          (effect) => effect.id === "dark-inspiration"
        ),
        `Dark Inspiration in the party of ${id}`
      );
      const spiritHealers = inspiration.gains.filter(
        (gainer) =>
          gainer.startsWith("h-priest") || gainer.startsWith("h-druid")
      );

      expect(spiritHealers.length).toBeGreaterThanOrEqual(2);
    }
  });

  test("the tanks get Devotion Aura and the Imp's Blood Pact", () => {
    const names = effectNames(FORTY, "t-warrior-1");

    expect(names).toContain("Devotion Aura");
    expect(names).toContain("Blood Pact");
    expect(
      partyWith(FORTY, "t-warrior-1").members.filter((id) =>
        id.startsWith("t-")
      )
    ).toHaveLength(4);
  });

  test("healers are no longer spread one to a party", () => {
    const healersIn = partyGroups(FORTY).map(
      (party) => party.members.filter((id) => id.startsWith("h-")).length
    );

    expect(Math.max(...healersIn)).toBeGreaterThanOrEqual(3);
    expect(healersIn.filter((count) => count === 0).length).toBeGreaterThan(0);
  });

  test("Chain Heal does not pull a healing shaman to the melee", () => {
    const playing = [
      player("t1", "tank", "Warrior"),
      player("m1", "melee", "Rogue"),
      player("m2", "melee", "Rogue"),
      player("m3", "melee", "Warrior"),
      player("m4", "melee", "Warrior"),
      player("r1", "ranged", "Mage"),
      player("r2", "ranged", "Mage"),
      player("h1", "healer", "Priest"),
      player("h2", "healer", "Druid"),
      player("h3", "healer", "Shaman"),
    ];

    expect(partyWith(playing, "h3").members).toEqual([
      "r1",
      "r2",
      "h1",
      "h2",
      "h3",
    ]);
  });

  test("where players stand only breaks ties: it never costs a party a buff", () => {
    // five who stand at range and five at the boss, but the paladin's aura is worth more with the tank
    const playing = [
      player("t1", "tank", "Warrior"),
      player("m1", "melee", "Rogue"),
      player("m2", "melee", "Rogue"),
      player("m3", "melee", "Rogue"),
      player("m4", "melee", "Rogue"),
      player("m5", "melee", "Rogue"),
      player("r1", "ranged", "Hunter"),
      player("r2", "ranged", "Hunter"),
      player("r3", "ranged", "Hunter"),
      player("h1", "healer", "Paladin"),
    ];

    expect(partyWith(playing, "h1").members).toContain("t1");
  });

  test("without anything party-only, players who stand together sit together", () => {
    const playing = [
      player("t1", "tank", "Warrior"),
      player("m1", "melee", "Rogue"),
      player("m2", "melee", "Rogue"),
      player("m3", "melee", "Warrior"),
      player("m4", "melee", "Warrior"),
      player("r1", "ranged", "Mage"),
      player("r2", "ranged", "Mage"),
      player("r3", "ranged", "Mage"),
      player("r4", "ranged", "Hunter"),
      player("h1", "healer", "Priest"),
    ];

    expect(partyGroups(playing).map((party) => party.members)).toEqual([
      ["t1", "m1", "m2", "m3", "m4"],
      ["r1", "r2", "r3", "r4", "h1"],
    ]);
  });

  test("the reason says who is in the party and what it gets", () => {
    const { reason } = partyWith(FORTY, "t-warrior-1");

    expect(reason).toContain("4 tanks");
    expect(reason).toContain("Devotion Aura");
  });
});

describe("a leader's pins", () => {
  test("a pinned player stays in their party and the rest is seated around them", () => {
    const pinned = partyGroups(FORTY, new Map([[SHAMAN, 2]]));
    const party = must(pinned[1], "party 2");

    expect(party.members).toContain(SHAMAN);
    expect(pinned.every((group) => group.members.length === 5)).toBe(true);
    // the healers follow the shaman's mana totems into party 2
    expect(
      party.members.filter((id) => id.startsWith("h-")).length
    ).toBeGreaterThanOrEqual(3);
  });

  test("a pin to a party that does not exist is ignored", () => {
    const parties = partyGroups(
      [player("1", "tank", "Warrior"), player("2", "healer", "Priest")],
      new Map([["2", 4]])
    );

    expect(parties).toHaveLength(1);
    expect(must(parties[0], "the party").members).toEqual(["1", "2"]);
  });

  test("a party a leader chose stays a party when it has few players", () => {
    const parties = partyGroups(TWENTY.slice(0, 6), new Map(), 3);

    expect(parties.map((party) => party.members.length)).toEqual([5, 1, 0]);
  });

  test("pins that overfill a party are kept: the leader is told elsewhere", () => {
    const six = TWENTY.slice(0, 6);
    const parties = partyGroups(
      six,
      new Map(six.map((entry) => [entry.id, 1])),
      2
    );

    expect(parties.map((party) => party.members.length)).toEqual([6, 0]);
  });

  test("pinning everyone where they are changes nothing", () => {
    const placed = groupPlan(FORTY);
    const again = groupPlan(
      FORTY,
      new Map(
        placed.parties.flatMap((party) =>
          party.members.map((id) => [id, party.number] as const)
        )
      )
    );

    expect(again.parties).toEqual(placed.parties);
    expect(again.raid).toEqual(placed.raid);
  });
});

describe("the seating is as good as it can be made", () => {
  const raids = [
    { name: "twenty", playing: TWENTY },
    { name: "twenty-five", playing: TWENTY_FIVE },
    { name: "forty", playing: FORTY },
  ];

  for (const { name, playing } of raids) {
    const plan = groupPlan(playing);
    const seating = plan.parties.map((party) => party.members);

    test(`${name}: worth more than the seating by lanes it replaced`, () => {
      const before = scoreOfSeating(playing, lanePlacement(playing));

      expect(plan.score).toBeGreaterThan(before);
    });

    test(`${name}: no swap of two players makes it better`, () => {
      const ids = playing.map((entry) => entry.id);
      const partyOf = (id: string) =>
        seating.findIndex((members) => members.includes(id));

      for (const [position, first] of ids.entries()) {
        for (const second of ids.slice(position + 1)) {
          if (partyOf(first) === partyOf(second)) {
            continue;
          }

          const swapped = seating.map((members) =>
            members.map((id) => {
              if (id === first) {
                return second;
              }

              return id === second ? first : id;
            })
          );

          expect(scoreOfSeating(playing, swapped)).toBeLessThanOrEqual(
            plan.score + EPSILON
          );
        }
      }
    });
  }

  test("forty players are seated in well under 50 ms", () => {
    const times = Array.from({ length: 5 }, (_unused, run) => {
      // new ids each run, so that no plan worked out before is reused
      const playing = FORTY.map((entry) => ({
        ...entry,
        id: `${entry.id}-${run}`,
      }));
      const start = performance.now();

      groupPlan(playing);

      return performance.now() - start;
    });

    expect(
      must(times.sort((left, right) => left - right)[2], "the median")
    ).toBeLessThan(50);
  });
});
