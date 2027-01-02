import { describe, expect, test } from "bun:test";

import { wantedViewOf } from "@/features/communities/components/CommunityWanted/CommunityWanted.utils";

describe("wantedViewOf", () => {
  test("is nothing when the community looks for nobody in particular", () => {
    expect(wantedViewOf([])).toBeNull();
  });

  test("splits the most wanted from the welcome", () => {
    const view = wantedViewOf([
      { cls: "Priest", group: "healer", level: "wanted" },
      { cls: "Mage", group: "damage", level: "welcome" }
    ]);

    expect(view?.wanted.map(({ cls, role }) => [cls, role])).toEqual([
      ["Priest", "Healer"]
    ]);
    expect(view?.welcome.map(({ cls, role }) => [cls, role])).toEqual([
      ["Mage", "Damage"]
    ]);
  });
});
