import { describe, expect, test } from "bun:test";

import {
  buffLabel,
  needsText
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
  test("a plain buff is its name", () => {
    expect(buffLabel(buff)).toBe("Furious Howl");
    expect(needsText(buff)).toBe("");
  });

  test("a buff carries what it needs and the mark of an assumed talent", () => {
    expect(needsText({ ...buff, needs: "the Imp out near the tanks" })).toBe(
      " (needs the Imp out near the tanks)"
    );
    expect(buffLabel({ ...buff, name: "Trueshot Aura", assumed: true })).toBe(
      "Trueshot Aura*"
    );
  });
});
