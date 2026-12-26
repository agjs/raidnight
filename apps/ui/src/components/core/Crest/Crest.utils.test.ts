import { expect, test } from "bun:test";

import { crestSpritePosition } from "@/components/core/Crest/Crest.utils";

test("places crests on the four-by-four sheet", () => {
  expect(crestSpritePosition("sun")).toBe("0% 0%");
  expect(crestSpritePosition("swords")).toBe(`0% ${String(100 / 3)}%`);
  expect(crestSpritePosition("shield")).toBe("100% 100%");
});

test("an unknown or missing crest shows the first emblem", () => {
  expect(crestSpritePosition("nope")).toBe("0% 0%");
  expect(crestSpritePosition(undefined)).toBe("0% 0%");
});
