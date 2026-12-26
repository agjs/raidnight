import { expect, test } from "bun:test";

import { classSpritePosition } from "@/components/core/ClassIcon/ClassIcon.utils";

test("places each class on the three-by-three sheet", () => {
  expect(classSpritePosition("Warrior")).toBe("0% 0%");
  expect(classSpritePosition("Hunter")).toBe("100% 0%");
  expect(classSpritePosition("Priest")).toBe("50% 50%");
  expect(classSpritePosition("Druid")).toBe("100% 100%");
});
