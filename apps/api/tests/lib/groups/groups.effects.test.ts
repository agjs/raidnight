import { describe, expect, test } from "bun:test";
import { CLASSES } from "../../../src/lib/classes/classes.constants";
import {
  SLOT_PHRASE,
  TREE_OF_SPEC,
} from "../../../src/lib/groups/groups.constants";
import { EFFECTS } from "../../../src/lib/groups/groups.effects";
import {
  PARTY_WEIGHTS,
  RAID_WEIGHTS,
} from "../../../src/lib/groups/groups.weights.constants";

const idsScored = (scoring: string): string[] =>
  EFFECTS.filter((effect) => effect.scoring === scoring)
    .map((effect) => effect.id)
    .sort();

describe("the table of effects", () => {
  test("every effect has its own id and a spell id to check it by", () => {
    const ids = EFFECTS.map((effect) => effect.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(EFFECTS.every((effect) => effect.spellId > 0)).toBe(true);
  });

  test("every effect belongs to a class of the game", () => {
    const classes: readonly string[] = CLASSES;

    expect(EFFECTS.filter((effect) => !classes.includes(effect.cls))).toEqual(
      []
    );
  });

  test("every spec and talent tree named is one the app knows", () => {
    for (const effect of EFFECTS) {
      const trees = TREE_OF_SPEC[effect.cls] ?? {};
      const specs = [...effect.specs, ...(effect.talent?.typicalFor ?? [])];

      expect(specs.filter((spec) => trees[spec] === undefined)).toEqual([]);

      if (effect.talent !== null) {
        expect(Object.values(trees)).toContain(effect.talent.tree);
      }
    }
  });

  test("every slot has a name for the sentence that says it is taken", () => {
    const slots = EFFECTS.flatMap((effect) =>
      effect.slot === null ? [] : [effect.slot]
    );

    expect(slots.filter((slot) => SLOT_PHRASE[slot] === undefined)).toEqual([]);
  });

  test("the party weights are for exactly the effects parties are built around", () => {
    expect(Object.keys(PARTY_WEIGHTS).sort()).toEqual(idsScored("party"));
  });

  test("the raid weights are for exactly the raid-wide effects that are covered", () => {
    expect(Object.keys(RAID_WEIGHTS).sort()).toEqual(idsScored("raid"));
  });

  test("a weight is only given to players the effect helps", () => {
    for (const effect of EFFECTS) {
      const weights = PARTY_WEIGHTS[effect.id] ?? RAID_WEIGHTS[effect.id] ?? {};

      expect(
        Object.keys(weights).filter(
          (profile) => !effect.benefits.some((known) => known === profile)
        )
      ).toEqual([]);
    }
  });

  test("an effect parties are built around reaches a party; one covered for the raid reaches the raid", () => {
    expect(
      EFFECTS.filter(
        (effect) => effect.scoring === "party" && effect.reach !== "party"
      )
    ).toEqual([]);
    expect(
      EFFECTS.filter(
        (effect) => effect.scoring === "raid" && effect.reach !== "raid"
      )
    ).toEqual([]);
  });

  test("what is said about two of the same in one party is marked as confirmed or as taken over from Classic", () => {
    const evidenceOf = (id: string) =>
      EFFECTS.find((effect) => effect.id === id)?.stacksEvidence;

    expect(evidenceOf("dark-inspiration")).toBe("verified");
    expect(evidenceOf("vampiric-embrace")).toBe("verified");

    for (const id of [
      "mana-spring-totem",
      "devotion-aura",
      "concentration-aura",
      "blood-pact",
    ]) {
      expect(evidenceOf(id)).toBe("inferred");
    }
  });

  test("every effect parties are built around says how far it reaches", () => {
    expect(
      EFFECTS.filter(
        (effect) => effect.scoring === "party" && effect.radius === null
      )
    ).toEqual([]);
  });

  test("the effects that depend on the boss are known but not counted", () => {
    expect(idsScored("situational")).toEqual([
      "aspect-of-the-wild",
      "disease-cleansing-totem",
      "fire-resistance-totem",
      "frost-resistance-totem",
      "grounding-totem",
      "holy-nova",
      "nature-resistance-totem",
      "poison-cleansing-totem",
      "resistance-auras",
      "stoneskin-totem",
      "tranquility",
      "tremor-totem",
      "windwall-totem",
    ]);
    expect(idsScored("none")).toEqual([
      "aspect-of-the-pack",
      "chain-heal",
      "paranoia",
      "prayer-of-mending",
      "shadow-weaving",
    ]);
  });
});
