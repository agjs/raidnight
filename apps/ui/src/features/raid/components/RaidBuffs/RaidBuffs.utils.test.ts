import { describe, expect, test } from "bun:test";

import { buffText } from "@/features/raid/components/RaidBuffs/RaidBuffs.utils";

const buff = {
  id: "furious-howl",
  name: "Furious Howl",
  needs: null,
  assumed: false
};

describe("buffText", () => {
  test("a plain buff is its name", () => {
    expect(buffText(buff)).toBe("Furious Howl");
  });

  test("a buff carries what it needs and the mark of an assumed talent", () => {
    expect(
      buffText({
        ...buff,
        name: "Blood Pact",
        needs: "the Imp out near the tanks"
      })
    ).toBe("Blood Pact (needs the Imp out near the tanks)");
    expect(buffText({ ...buff, name: "Trueshot Aura", assumed: true })).toBe(
      "Trueshot Aura*"
    );
  });
});
