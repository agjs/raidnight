import { expect, test } from "bun:test";

import {
  canReserveAgain,
  isLocked,
  picksLeft,
  reserveAction
} from "@/lib/raid/reserves";

test("locks follow the raid start unless a leader decides", () => {
  expect(isLocked(true, null)).toBe(true);
  expect(isLocked(false, null)).toBe(false);
  expect(isLocked(true, false)).toBe(false);
  expect(isLocked(false, true)).toBe(true);
});

test("the button for an item", () => {
  const open = { picks: [1], limit: 2, locked: false };

  expect(reserveAction(open, 1)).toBe("undo");
  expect(reserveAction(open, 2)).toBe("reserve");
  expect(reserveAction({ ...open, picks: [1, 3] }, 2)).toBe("full");
  expect(reserveAction({ ...open, locked: true }, 2)).toBe("locked");
  expect(reserveAction({ ...open, locked: true }, 1)).toBe("locked");
});

test("picks left is zero once locked", () => {
  expect(picksLeft({ picks: [1], limit: 2, locked: false })).toBe(1);
  expect(picksLeft({ picks: [1], limit: 2, locked: true })).toBe(0);
});

test("a second reserve on the same item", () => {
  const open = { picks: [1], limit: 2, perItem: 2, locked: false };

  expect(canReserveAgain(open, 1)).toBe(true);
  // not picked yet: that is a first reserve
  expect(canReserveAgain(open, 2)).toBe(false);
  expect(canReserveAgain({ ...open, perItem: 1 }, 1)).toBe(false);
  expect(canReserveAgain({ ...open, picks: [1, 1] }, 1)).toBe(false);
  expect(canReserveAgain({ ...open, picks: [1, 3] }, 1)).toBe(false);
  expect(canReserveAgain({ ...open, locked: true }, 1)).toBe(false);
});
