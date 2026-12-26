import { expect, test } from "bun:test";

import {
  focusablesOf,
  pickFocusTarget,
  wrapTarget
} from "@/components/ui/Dialog/Dialog.utils";

const items = ["first", "middle", "last"];

test("wraps focus at either end only", () => {
  expect(wrapTarget(items, "last", false)).toBe("first");
  expect(wrapTarget(items, "first", true)).toBe("last");
  expect(wrapTarget(items, "middle", false)).toBeNull();
  expect(wrapTarget(items, "first", false)).toBeNull();
  expect(wrapTarget([], "first", false)).toBeNull();
});

test("keeps the focusable items in order", () => {
  expect(focusablesOf(items)).toEqual(["first", "middle", "last"]);
  expect(focusablesOf(items)).not.toBe(items);
});

test("focuses the marked field, else the drawer itself", () => {
  const plain = { name: "drawer" };

  expect(pickFocusTarget("field", plain)).toBe("field");
  expect(pickFocusTarget(null, plain)).toBe(plain);
});
