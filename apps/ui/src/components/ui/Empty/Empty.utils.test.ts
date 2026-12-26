import { expect, test } from "bun:test";

import { hasContent } from "@/components/ui/Empty/Empty.utils";

test("leaves out empty slots but keeps zero", () => {
  expect(hasContent(undefined)).toBe(false);
  expect(hasContent(null)).toBe(false);
  expect(hasContent(false)).toBe(false);
  expect(hasContent("")).toBe(false);
  expect(hasContent(0)).toBe(true);
  expect(hasContent("x")).toBe(true);
});
