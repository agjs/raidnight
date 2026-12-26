import { describe, expect, test } from "bun:test";

import {
  recipesWord,
  skillText
} from "@/components/core/ProfilePage/ProfilePage.utils";

describe("skillText", () => {
  test("shows the skill against its maximum when there is one", () => {
    expect(skillText(225, 300)).toBe("225 / 300");
  });

  test("shows the skill alone when no maximum is known", () => {
    expect(skillText(225, null)).toBe("225");
    expect(skillText(225, 0)).toBe("225");
  });
});

describe("recipesWord", () => {
  test("uses the singular for one recipe", () => {
    expect(recipesWord(1)).toBe("recipe");
  });

  test("uses the plural otherwise", () => {
    expect(recipesWord(0)).toBe("recipes");
    expect(recipesWord(3)).toBe("recipes");
  });
});
