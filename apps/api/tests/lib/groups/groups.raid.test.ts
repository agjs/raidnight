import { describe, expect, test } from "bun:test";
import { groupPlan } from "../../../src/lib/groups/groups";
import { type IPlaying } from "../../../src/lib/groups/groups.types";
import { FORTY, player } from "../../helpers/groups";
import { must } from "../../helpers/must";

const WINDFURY = "windfury-totem";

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
  test("a full raid covers every one of them", () => {
    const { covered, missing } = raidOf(FORTY);

    expect(covered.map((effect) => effect.id).sort()).toEqual([
      "battle-shout",
      "flametongue-totem",
      "furious-howl",
      "grace-of-air-totem",
      "leader-of-the-pack",
      "moonkin-aura",
      "strength-of-earth-totem",
      "trueshot-aura",
      WINDFURY,
    ]);
    expect(missing).toEqual([]);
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
      id: "grace-of-air-totem",
      name: "Grace of Air Totem",
      reason: "no shaman free for an Air totem",
    });
  });

  test("with hunters and no melee the one Air totem is Grace of Air", () => {
    const playing = [
      player("r1", "ranged", "Hunter"),
      player("r2", "ranged", "Hunter"),
      player("s1", "healer", "Shaman"),
    ];

    expect(providerOf(playing, "grace-of-air-totem")).toBe("s1");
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
    expect(providerOf(playing, "grace-of-air-totem")).toBe("s1");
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
    expect(reasons["moonkin-aura"]).toBe("no Balance druid");
    expect(reasons["arcane-brilliance"]).toBe("no mage");
    // a bear tank is there
    expect(reasons["leader-of-the-pack"]).toBeUndefined();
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
      reason: "no hunter with Trueshot Aura",
    });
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
      "Flametongue Totem",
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

  test("Furious Howl says what it needs", () => {
    const howl = must(
      raidOf([...melee, player("r1", "ranged", "Hunter")]).covered.find(
        (effect) => effect.id === "furious-howl"
      ),
      "Furious Howl"
    );

    expect(howl.needs).toBe("wolf pet");
  });
});
