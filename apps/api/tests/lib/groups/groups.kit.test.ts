import { describe, expect, test } from "bun:test";
import { broughtBy, playingAs } from "../../../src/lib/groups/groups.kit";
import {
  type IGroupCharacter,
  type IPlaying,
} from "../../../src/lib/groups/groups.types";

const MANA_TIDE = "mana-tide-totem";

const idsOf = (playing: IPlaying): string[] =>
  broughtBy(playing).map((entry) => entry.effect.id);

const basisOf = (playing: IPlaying, id: string): string | undefined =>
  broughtBy(playing).find((entry) => entry.effect.id === id)?.basis;

const shaman: IGroupCharacter = {
  cls: "Shaman",
  mainRole: "healer",
  spec: "restoration",
  secondRole: "melee",
  secondSpec: "enhancement",
  talents: [
    {
      active: true,
      trees: [
        { name: "Restoration", points: 36 },
        { name: "Enhancement", points: 15 },
      ],
    },
    {
      active: false,
      trees: [
        { name: "Enhancement", points: 41 },
        { name: "Restoration", points: 10 },
      ],
    },
  ],
};

describe("what a player brings", () => {
  test("every shaman brings the totems of the spellbook", () => {
    const ids = idsOf({ id: "s", role: "melee", cls: "Shaman" });

    expect(ids).toContain("windfury-totem");
    expect(ids).toContain("mana-spring-totem");
    expect(ids).not.toContain("devotion-aura");
  });

  test("a player without a class brings nothing", () => {
    expect(idsOf({ id: "x", role: "healer" })).toEqual([]);
  });

  test("an effect of one spec is brought only in that spec", () => {
    expect(idsOf({ id: "p", role: "ranged", cls: "Priest" })).toContain(
      "dark-inspiration"
    );
    expect(idsOf({ id: "p", role: "healer", cls: "Priest" })).not.toContain(
      "dark-inspiration"
    );
    expect(idsOf({ id: "d", role: "tank", cls: "Druid" })).toContain(
      "leader-of-the-pack"
    );
    expect(idsOf({ id: "d", role: "healer", cls: "Druid" })).not.toContain(
      "leader-of-the-pack"
    );
  });

  test("an effect that needs no talent is known, not assumed", () => {
    expect(
      basisOf({ id: "s", role: "healer", cls: "Shaman" }, "mana-spring-totem")
    ).toBe("known");
  });

  test("without talent data a talent usual for the spec is assumed", () => {
    expect(basisOf({ id: "s", role: "healer", cls: "Shaman" }, MANA_TIDE)).toBe(
      "assumed"
    );
    // not usual for an enhancement shaman
    expect(
      basisOf({ id: "s", role: "melee", cls: "Shaman" }, MANA_TIDE)
    ).toBeUndefined();
  });

  test("a talent that is a matter of taste is never assumed", () => {
    expect(idsOf({ id: "p", role: "healer", cls: "Priest" })).not.toContain(
      "holy-nova"
    );
  });

  test("with talent data, enough points in the tree bring the talent", () => {
    const trees = [
      { name: "Elemental", points: 36 },
      { name: "Restoration", points: 15 },
    ];

    expect(
      basisOf(
        { id: "s", role: "ranged", cls: "Shaman", spec: "elemental", trees },
        MANA_TIDE
      )
    ).toBe("points");
  });

  test("with talent data, too few points mean the talent is not taken", () => {
    const trees = [
      { name: "Restoration", points: 10 },
      { name: "Enhancement", points: 41 },
    ];

    expect(
      idsOf({
        id: "s",
        role: "healer",
        cls: "Shaman",
        spec: "restoration",
        trees,
      })
    ).not.toContain(MANA_TIDE);
    expect(
      idsOf({
        id: "h",
        role: "ranged",
        cls: "Hunter",
        trees: [{ name: "Beast Mastery", points: 51 }],
      })
    ).not.toContain("trueshot-aura");
  });
});

describe("a character in the role it plays", () => {
  test("the main role plays the main spec with that spec's talents", () => {
    const playing = playingAs("s", "healer", shaman);

    expect(playing.spec).toBe("restoration");
    expect(playing.trees?.[0]).toEqual({ name: "Restoration", points: 36 });
    expect(basisOf(playing, MANA_TIDE)).toBe("points");
  });

  test("the second role plays the second spec with its own talents", () => {
    const playing = playingAs("s", "melee", shaman);

    expect(playing.spec).toBe("enhancement");
    expect(playing.trees?.[0]).toEqual({ name: "Enhancement", points: 41 });
    // ten points in Restoration do not reach Mana Tide
    expect(idsOf(playing)).not.toContain(MANA_TIDE);
  });

  test("a role that is neither spec takes the class's usual spec for it, talents unknown", () => {
    const playing = playingAs("s", "ranged", shaman);

    expect(playing.spec).toBe("elemental");
    expect(playing.trees).toBeNull();
  });

  test("talents that were never read are unknown", () => {
    const playing = playingAs("s", "healer", { ...shaman, talents: null });

    expect(playing.trees).toBeNull();
    expect(basisOf(playing, MANA_TIDE)).toBe("assumed");
  });

  test("a character we know nothing of is placed by role alone", () => {
    expect(playingAs("x", "tank", undefined)).toEqual({
      id: "x",
      role: "tank",
    });
  });
});
