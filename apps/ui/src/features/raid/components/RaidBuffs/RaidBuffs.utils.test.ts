import { describe, expect, test } from "bun:test";

import {
  buffLabel,
  halvesOf,
  notesOf
} from "@/features/raid/components/RaidBuffs/RaidBuffs.utils";

const buff = {
  id: "furious-howl",
  name: "Furious Howl",
  gives: "Melee attack power around the hunter's wolf",
  numbers: "+84 melee attack power",
  needs: null,
  assumed: false
};

describe("a buff in the raid's list", () => {
  test("a plain buff is its name, with nothing more to say", () => {
    expect(buffLabel(buff)).toBe("Furious Howl");
    expect(notesOf(buff)).toEqual([]);
  });

  test("a buff that needs something is marked, and its tooltip says what", () => {
    const pact = { ...buff, name: "Blood Pact", needs: "the Imp out" };

    expect(buffLabel(pact)).toBe("Blood Pact (if)");
    expect(notesOf(pact)).toEqual(["Needs the Imp out."]);
  });

  test("an assumed talent is said in the tooltip, not on the name", () => {
    const aura = { ...buff, name: "Trueshot Aura", assumed: true };

    expect(buffLabel(aura)).toBe("Trueshot Aura");
    expect(notesOf(aura)).toEqual([
      "Talent assumed from the spec, not read from the game yet."
    ]);
  });
});

describe("the two lists of players", () => {
  const provider = (id: string, count: number) => ({
    id,
    name: id,
    style: undefined,
    runs: Array.from({ length: count }, (_, index) => ({
      id: `${id}-${String(index)}`,
      label: "Buff",
      title: "Buff",
      gives: "",
      numbers: "",
      notes: []
    }))
  });

  test("are cut where the buffs are about half, in line-up order", () => {
    const halves = halvesOf([
      provider("a", 1),
      provider("b", 3),
      provider("c", 1),
      provider("d", 1)
    ]);

    expect(halves.map((half) => half.providers.map((one) => one.id))).toEqual([
      ["a", "b"],
      ["c", "d"]
    ]);
  });

  test("one player is one list", () => {
    expect(halvesOf([provider("a", 2)])).toHaveLength(1);
  });
});
