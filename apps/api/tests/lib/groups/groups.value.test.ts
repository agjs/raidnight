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

  test("a totem counts less for party members who stand elsewhere", () => {
    const near = scoreOf([player("s", "healer", "Shaman"), ...casters]);
    const far = scoreOf([
      player("s", "melee", "Shaman", "enhancement"),
      ...casters,
    ]);

    // the same Mana Spring for the same three mages, but the melee shaman stands at the boss
    expect(near).toBeGreaterThan(far);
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
