import { describe, expect, test } from "bun:test";
import { type IPlaying } from "../../../src/lib/groups/groups.types";
import { planOfSeating, player } from "../../helpers/groups";
import { must } from "../../helpers/must";

// The effects that run in the first party when these players sit in it together.
function partyOf(members: IPlaying[], others: IPlaying[] = []) {
  const plan = planOfSeating(
    [...members, ...others],
    [
      members.map((entry) => entry.id),
      ...(others.length > 0 ? [others.map((entry) => entry.id)] : []),
    ]
  );

  return must(plan.parties[0], "the first party");
}

const namesOf = (members: IPlaying[], others: IPlaying[] = []): string[] =>
  partyOf(members, others).effects.map((effect) => effect.name);

const healers = [
  player("h1", "healer", "Priest"),
  player("h2", "healer", "Druid"),
  player("h3", "healer", "Paladin"),
];
const tanks = [
  player("t1", "tank", "Warrior"),
  player("t2", "tank", "Warrior"),
];
const casters = [
  player("c1", "ranged", "Mage"),
  player("c2", "ranged", "Mage"),
  player("c3", "ranged", "Mage"),
];

describe("what runs in a party", () => {
  test("a shaman with healers runs Mana Spring; with warriors and rogues, Healing Stream", () => {
    const shaman = player("s", "healer", "Shaman");

    expect(namesOf([shaman, ...healers])).toContain("Mana Spring Totem");
    expect(
      namesOf([
        player("s", "melee", "Shaman", "enhancement"),
        ...tanks,
        player("m1", "melee", "Rogue"),
      ])
    ).toEqual(["Healing Stream Totem"]);
  });

  test("a paladin with the tanks runs Devotion Aura, with casters Concentration Aura", () => {
    const paladin = player("p", "melee", "Paladin");

    expect(namesOf([paladin, ...tanks])).toContain("Devotion Aura");
    expect(namesOf([paladin, ...tanks])).not.toContain("Concentration Aura");
    expect(namesOf([paladin, ...casters])).toEqual(["Concentration Aura"]);
  });

  test("two paladins with the tanks run two different auras", () => {
    const names = namesOf([
      player("p1", "tank", "Paladin"),
      player("p2", "melee", "Paladin"),
      ...tanks,
    ]);

    expect(names).toContain("Devotion Aura");
    expect(names).toContain("Retribution Aura");
  });

  test("two of the same totem count once, and the second shaman runs something else", () => {
    const party = partyOf([
      player("s1", "healer", "Shaman"),
      player("s2", "healer", "Shaman"),
      player("m1", "melee", "Rogue"),
      ...tanks,
    ]);
    const totems = party.effects.map((effect) => effect.id);

    expect(totems.filter((id) => id === "mana-spring-totem")).toHaveLength(1);
    expect(totems).toContain("healing-stream-totem");
  });

  test("an effect lists the members who gain from it", () => {
    const party = partyOf([
      player("sp", "ranged", "Priest"),
      ...healers,
      player("m1", "melee", "Rogue"),
    ]);
    const inspiration = must(
      party.effects.find((effect) => effect.id === "dark-inspiration"),
      "Dark Inspiration"
    );

    expect(inspiration.provider).toBe("sp");
    // the rogue has no use for Spirit
    expect(inspiration.gains.sort()).toEqual(["h1", "h2", "h3", "sp"]);
    expect(inspiration.assumed).toBe(true);
  });

  test("an effect that helps nobody in the party is not listed", () => {
    expect(
      namesOf([player("w", "ranged", "Warlock"), ...casters])
    ).not.toContain("Blood Pact");
    expect(namesOf([player("w", "ranged", "Warlock"), ...tanks])).toContain(
      "Blood Pact"
    );
  });

  test("a slot used for the raid is not used again for the party", () => {
    // the only shaman drops Strength of Earth for the raid: no second Earth totem, and Mana Spring is still free
    const party = partyOf([
      player("s", "healer", "Shaman"),
      ...tanks,
      ...healers.slice(0, 2),
    ]);

    expect(party.effects.map((effect) => effect.name)).toContain(
      "Mana Spring Totem"
    );
    expect(party.effects.map((effect) => effect.id)).not.toContain(
      "strength-of-earth-totem"
    );
  });
});

describe("what a party is worth", () => {
  const scoreOf = (members: IPlaying[]): number =>
    planOfSeating(members, [members.map((entry) => entry.id)]).score;

  test("a healer's mana totem is worth more than a caster's", () => {
    const shaman = player("s", "healer", "Shaman");

    expect(scoreOf([shaman, ...healers])).toBeGreaterThan(
      scoreOf([shaman, ...casters])
    );
  });

  test("a Shadow priest is worth more with priests and druids than with paladins", () => {
    const shadow = player("sp", "ranged", "Priest");

    expect(
      scoreOf([
        shadow,
        player("h1", "healer", "Priest"),
        player("h2", "healer", "Druid"),
      ])
    ).toBeGreaterThan(
      scoreOf([
        shadow,
        player("h1", "healer", "Paladin"),
        player("h2", "healer", "Paladin"),
      ])
    );
  });

  test("Dark Inspiration is worth most to priests and druids, half to a shaman, little to a paladin", () => {
    const shadow = player("sp", "ranged", "Priest");
    const withHealer = (cls: string) =>
      scoreOf([shadow, player("h", "healer", cls)]) -
      scoreOf([player("x", "ranged", "Mage"), player("h", "healer", cls)]);

    expect(withHealer("Priest")).toBeCloseTo(withHealer("Druid"), 6);
    expect(withHealer("Priest")).toBeGreaterThan(withHealer("Shaman"));
    expect(withHealer("Shaman")).toBeGreaterThan(withHealer("Paladin"));
    // a mage gains next to nothing from Spirit
    expect(
      scoreOf([shadow, player("c", "ranged", "Mage")]) -
        scoreOf([
          player("x", "ranged", "Warlock"),
          player("c", "ranged", "Mage"),
        ])
    ).toBeLessThan(0.5);
  });

  test("two Shadow priests in a party: Dark Inspiration counts once, each Vampiric Embrace on its own", () => {
    const party = partyOf([
      player("sp1", "ranged", "Priest"),
      player("sp2", "ranged", "Priest"),
      ...tanks,
    ]);
    const ids = party.effects.map((effect) => effect.id);

    expect(ids.filter((id) => id === "dark-inspiration")).toHaveLength(1);
    expect(ids.filter((id) => id === "vampiric-embrace")).toHaveLength(2);
  });

  test("Dark Inspiration reaches the whole party wherever it stands", () => {
    const healer = player("h", "healer", "Priest");
    // a Shadow priest at range and a (made-up) one in melee give the healer the same
    const atRange = scoreOf([player("sp", "ranged", "Priest"), healer]);
    const alone = scoreOf([healer]);

    expect(atRange - alone).toBeGreaterThanOrEqual(4);
  });

  test("a totem dropped between the camps loses little; an aura centred on its caster loses more", () => {
    const mages = casters;
    const totemNear = scoreOf([
      player("s", "ranged", "Shaman", "elemental"),
      ...mages,
    ]);
    const totemFar = scoreOf([
      player("s", "melee", "Shaman", "enhancement"),
      ...mages,
    ]);
    const auraNear = scoreOf([player("p", "healer", "Paladin"), ...mages]);
    const auraFar = scoreOf([player("p", "melee", "Paladin"), ...mages]);
    // what the three mages get: the score without the provider's own gain and without the pairs who stand together
    const magesGain = (score: number, own: number, together: number) =>
      score - own - together;

    // Mana Spring: 2 per mage in full, nine tenths across the camps
    expect(magesGain(totemNear, 2, 6 * 0.02)).toBeCloseTo(6, 6);
    expect(magesGain(totemFar, 1, 3 * 0.02)).toBeCloseTo(5.4, 6);
    // Concentration Aura: 1.5 per mage in full, six tenths across the camps (a Holy paladin's heal adds to a pair)
    expect(magesGain(auraNear, 2, 6 * 0.03)).toBeCloseTo(4.5, 6);
    expect(magesGain(auraFar, 0, 3 * 0.02)).toBeCloseTo(2.7, 6);
  });

  test("Blood Pact says what it depends on", () => {
    const pact = must(
      partyOf([player("w", "ranged", "Warlock"), ...tanks]).effects.find(
        (effect) => effect.id === "blood-pact"
      ),
      "Blood Pact"
    );

    expect(pact.needs).toBe("the Imp out near the tanks");
  });

  test("players who stand together are worth more together", () => {
    const together = scoreOf([
      player("m1", "melee", "Rogue"),
      player("m2", "melee", "Rogue"),
      player("m3", "melee", "Rogue"),
    ]);
    const apart = scoreOf([
      player("m1", "melee", "Rogue"),
      player("m2", "melee", "Rogue"),
      player("c1", "ranged", "Mage"),
    ]);

    expect(together).toBeGreaterThan(apart);
  });
});
