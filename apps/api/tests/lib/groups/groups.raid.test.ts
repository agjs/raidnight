import { describe, expect, test } from "bun:test";
import { groupPlan } from "../../../src/lib/groups/groups";
import { EFFECTS } from "../../../src/lib/groups/groups.effects";
import { type IPlaying } from "../../../src/lib/groups/groups.types";
import { FORTY, player } from "../../helpers/groups";
import { must } from "../../helpers/must";

const WINDFURY = "windfury-totem";
const LITERAL = "grace-of-air-totem";
const HOWL = "furious-howl";

// What the table says an effect does: every line about an effect carries it.
const saysOf = (id: string) => {
  const effect = must(
    EFFECTS.find((entry) => entry.id === id),
    "the effect"
  );

  return { gives: effect.gives, numbers: effect.numbers };
};

const raidOf = (playing: readonly IPlaying[]) => groupPlan(playing).raid;

const providerOf = (playing: readonly IPlaying[], id: string) =>
  raidOf(playing).covered.find((effect) => effect.id === id)?.provider;

const melee = [
  player("m1", "melee", "Rogue"),
  player("m2", "melee", "Rogue"),
  player("m3", "melee", "Rogue"),
  player("t1", "tank", "Druid"),
];

describe("raid-wide effects", () => {
  test("a full raid covers every one that adds something", () => {
    const { covered, missing } = raidOf(FORTY);

    expect(covered.map((effect) => effect.id).sort()).toEqual([
      "battle-shout",
      LITERAL,
      "leader-of-the-pack",
      "strength-of-earth-totem",
      "trueshot-aura",
      WINDFURY,
    ]);
    expect(missing).toEqual([]);
  });

  test("the second crit aura runs but is counted once", () => {
    expect(raidOf(FORTY).duplicates).toEqual([
      {
        id: "moonkin-aura",
        name: "Moonkin Aura",
        ...saysOf("moonkin-aura"),
        provider: "r-moonkin",
        sameAs: "Leader of the Pack",
      },
    ]);
    // alone, it is the one that is covered
    expect(
      providerOf(
        [...melee.slice(0, 3), player("d", "ranged", "Druid")],
        "moonkin-aura"
      )
    ).toBe("d");
  });

  test("Flametongue Totem is covered only where Windfury Totem is not", () => {
    const shaman = player("s1", "healer", "Shaman");

    expect(providerOf([...melee, shaman], "flametongue-totem")).toBeUndefined();
    expect(
      raidOf([...melee, shaman]).missing.map((effect) => effect.id)
    ).not.toContain("flametongue-totem");
    // more hunters than melee: the one Air totem is Grace of Air, and the melee player gets Flametongue
    const hunters = [
      player("m1", "melee", "Rogue"),
      player("r1", "ranged", "Hunter"),
      player("r2", "ranged", "Hunter"),
      player("r3", "ranged", "Hunter"),
      player("r4", "ranged", "Hunter"),
      shaman,
    ];

    expect(providerOf(hunters, LITERAL)).toBe("s1");
    expect(providerOf(hunters, "flametongue-totem")).toBe("s1");
  });

  test("Furious Howl is offered, never counted as covered", () => {
    const { covered, options, missing, assignments } = raidOf([
      ...melee,
      player("r1", "ranged", "Hunter"),
      player("r2", "ranged", "Hunter"),
    ]);

    expect(options).toEqual([
      {
        id: HOWL,
        name: "Furious Howl",
        ...saysOf(HOWL),
        provider: "r1",
        gains: 4,
        needs: "a wolf that knows it",
      },
    ]);
    expect(covered.map((effect) => effect.id)).not.toContain(HOWL);
    expect(missing.map((effect) => effect.id)).not.toContain(HOWL);
    expect(
      assignments.flatMap((entry) => entry.effects.map((effect) => effect.id))
    ).not.toContain(HOWL);
  });

  test("an effect counts the players of this line-up who gain from it", () => {
    const windfury = must(
      raidOf(FORTY).covered.find((effect) => effect.id === WINDFURY),
      "Windfury"
    );

    // 11 melee and 4 tanks
    expect(windfury.gains).toBe(15);
    expect(
      raidOf(FORTY).covered.find((effect) => effect.id === "trueshot-aura")
        ?.gains
    ).toBe(3);
  });

  test("one shaman drops one Air totem: with melee it is Windfury, and Grace of Air is missing", () => {
    const playing = [...melee, player("s1", "healer", "Shaman")];
    const { missing } = raidOf(playing);

    expect(providerOf(playing, WINDFURY)).toBe("s1");
    expect(providerOf(playing, "strength-of-earth-totem")).toBe("s1");
    expect(missing).toContainEqual({
      id: LITERAL,
      name: "Grace of Air Totem",
      ...saysOf(LITERAL),
      reason: "no shaman free for an Air totem",
    });
  });

  test("with hunters and no melee the one Air totem is Grace of Air", () => {
    const playing = [
      player("r1", "ranged", "Hunter"),
      player("r2", "ranged", "Hunter"),
      player("s1", "healer", "Shaman"),
    ];

    expect(providerOf(playing, LITERAL)).toBe("s1");
    expect(providerOf(playing, WINDFURY)).toBeUndefined();
    // nobody would gain from Windfury, so it is not reported as missing either
    expect(raidOf(playing).missing.map((effect) => effect.id)).not.toContain(
      WINDFURY
    );
  });

  test("two shamans cover both Air totems, and the one in melee is asked first", () => {
    const playing = [
      ...melee,
      player("s1", "healer", "Shaman"),
      player("s2", "melee", "Shaman"),
    ];

    expect(providerOf(playing, WINDFURY)).toBe("s2");
    expect(providerOf(playing, LITERAL)).toBe("s1");
  });

  test("what is missing says why", () => {
    const playing = [
      ...melee,
      player("r1", "ranged", "Hunter"),
      player("h1", "healer", "Druid"),
    ];
    const reasons = Object.fromEntries(
      raidOf(playing).missing.map((effect) => [effect.id, effect.reason])
    );

    expect(reasons[WINDFURY]).toBe("no shaman");
    expect(reasons["battle-shout"]).toBe("no warrior");
    expect(reasons["arcane-brilliance"]).toBe("no mage");
    // a bear tank is there, and its crit aura is the same as the Moonkin's
    expect(reasons["leader-of-the-pack"]).toBeUndefined();
    expect(reasons["moonkin-aura"]).toBeUndefined();
    expect(
      raidOf(playing.filter((entry) => entry.id !== "t1")).missing
    ).toContainEqual({
      id: "leader-of-the-pack",
      name: "Leader of the Pack",
      ...saysOf("leader-of-the-pack"),
      reason: "no Feral druid",
    });
  });

  test("a hunter whose talents do not reach Trueshot Aura does not cover it", () => {
    const hunter: IPlaying = {
      id: "r1",
      role: "ranged",
      cls: "Hunter",
      spec: "beast_mastery",
      trees: [{ name: "Beast Mastery", points: 51 }],
    };

    expect(raidOf([hunter]).missing).toContainEqual({
      id: "trueshot-aura",
      name: "Trueshot Aura",
      ...saysOf("trueshot-aura"),
      reason: "no hunter with Trueshot Aura",
    });
  });

  test("a missing effect says what it would have given", () => {
    const missing = must(
      raidOf(melee).missing.find((effect) => effect.id === WINDFURY),
      "Windfury Totem, missing without a shaman"
    );

    expect(missing.gives).toBe("Extra attacks for everyone in melee");
    expect(missing.numbers).toContain("20% chance of an extra attack");
  });

  test("a provider's assignment lists what they run for the raid and for their party", () => {
    const playing = [
      ...melee,
      player("s1", "healer", "Shaman"),
      player("h1", "healer", "Priest"),
    ];
    const assignment = must(
      raidOf(playing).assignments.find((entry) => entry.player === "s1"),
      "the shaman's assignment"
    );

    expect(assignment.effects.map((effect) => effect.name)).toEqual([
      "Windfury Totem",
      "Strength of Earth Totem",
      "Mana Tide Totem",
      "Mana Spring Totem",
    ]);
  });

  test("assumed talents are listed, known ones are not", () => {
    const { assumptions } = raidOf([
      ...melee,
      player("r1", "ranged", "Hunter"),
      player("s1", "healer", "Shaman"),
    ]);

    expect(assumptions).toContainEqual({
      player: "r1",
      talent: "Trueshot Aura",
    });
    expect(assumptions).toContainEqual({
      player: "t1",
      talent: "Leader of the Pack",
    });
    expect(assumptions.map((entry) => entry.talent)).not.toContain(
      "Windfury Totem"
    );
  });
});
