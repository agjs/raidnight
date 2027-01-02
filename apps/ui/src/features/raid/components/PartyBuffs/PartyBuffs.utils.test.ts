import { describe, expect, test } from "bun:test";

import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import {
  buffViewOf,
  listOf
} from "@/features/raid/components/PartyBuffs/PartyBuffs.utils";

const player = (id: string, name: string): IRosterPlayer => ({
  id,
  name,
  cls: "Shaman",
  role: "healer",
  isYou: false,
  protectedBoss: null,
  slots: []
});

const players = [player("a", "Ann"), player("b", "Bo"), player("c", "Cy")];
const effect = {
  id: "mana-spring-totem",
  name: "Mana Spring Totem",
  gives: "Armor for the party",
  numbers: "+735 armor, 30 yd",
  provider: "a",
  gains: ["a", "b"],
  assumed: false,
  needs: null
};

describe("party buffs", () => {
  test("names are listed the way a sentence lists them", () => {
    expect(listOf(["Ann"])).toBe("Ann");
    expect(listOf(["Ann", "Bo"])).toBe("Ann and Bo");
    expect(listOf(["Ann", "Bo", "Cy"])).toBe("Ann, Bo and Cy");
  });

  test("a buff says who runs it and which other members gain", () => {
    const view = buffViewOf(effect, ["a", "b", "c"], players);

    expect(view.provider).toBe("Ann");
    expect(view.gainers).toBe("Bo");
  });

  test("a buff every member gains from is for the whole group", () => {
    expect(
      buffViewOf(
        { ...effect, gains: ["a", "b", "c"] },
        ["a", "b", "c"],
        players
      ).gainers
    ).toBe("the whole group");
  });

  test("a buff that depends on something says so in its label", () => {
    const view = buffViewOf(
      { ...effect, name: "Blood Pact", needs: "the Imp out near the tanks" },
      ["a", "b", "c"],
      players
    );

    expect(view.label).toBe("Blood Pact (if)");
    expect(view.needs).toBe("the Imp out near the tanks");
    expect(buffViewOf(effect, ["a", "b"], players).label).toBe(
      "Mana Spring Totem"
    );
  });

  test("a buff only its provider gains from names the provider", () => {
    expect(
      buffViewOf({ ...effect, gains: ["a"] }, ["a", "b", "c"], players).gainers
    ).toBe("Ann");
  });
});
