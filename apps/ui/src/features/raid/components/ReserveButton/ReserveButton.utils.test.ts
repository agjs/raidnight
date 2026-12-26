import { describe, expect, test } from "bun:test";

import {
  reserveButtonVariant,
  reserveLabel,
  toggledMessage
} from "@/features/raid/components/ReserveButton/ReserveButton.utils";

describe("reserveLabel", () => {
  test("words each action", () => {
    expect(reserveLabel("reserve", false)).toBe("Reserve");
    expect(reserveLabel("undo", true)).toBe("Reserved · undo");
    expect(reserveLabel("full", false)).toBe("No picks left");
    expect(reserveLabel("locked", false)).toBe("Locked");
    expect(reserveLabel("locked", true)).toBe("Reserved · locked");
  });
});

describe("reserveButtonVariant", () => {
  test("marks a picked row ivory and an open one steel", () => {
    expect(reserveButtonVariant("undo", true)).toBe("primary");
    expect(reserveButtonVariant("reserve", false)).toBe("steel");
  });

  test("uses steel for a button that holds nothing", () => {
    expect(reserveButtonVariant("reserve", false)).toBe("steel");
    expect(reserveButtonVariant("locked", false)).toBe("steel");
    expect(reserveButtonVariant("undo", true)).toBe("primary");
    expect(reserveButtonVariant("locked", true)).toBe("primary");
    expect(reserveButtonVariant("undo", true)).not.toBe("steel");
  });
});

describe("toggledMessage", () => {
  test("says what happened", () => {
    expect(toggledMessage(true, "Helm")).toBe("Removed from your reserves.");
    expect(toggledMessage(false, "Helm")).toBe("Reserved Helm.");
  });
});
