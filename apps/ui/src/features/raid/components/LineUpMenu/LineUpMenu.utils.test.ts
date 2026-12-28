import { afterAll, beforeAll, describe, expect, test } from "bun:test";

import { MENU_AREA } from "@/features/raid/components/LineUpMenu/LineUpMenu.constants";
import {
  detailLine,
  isInsideMenuArea,
  menuIconOf
} from "@/features/raid/components/LineUpMenu/LineUpMenu.utils";

const realElement = Object.getOwnPropertyDescriptor(globalThis, "Element");

class FakeElement extends EventTarget {
  private readonly matching: string;

  constructor(matching: string) {
    super();
    this.matching = matching;
  }

  closest(selector: string): FakeElement | null {
    return selector === this.matching ? this : null;
  }
}

beforeAll(() => {
  Object.defineProperty(globalThis, "Element", {
    configurable: true,
    value: FakeElement
  });
});

afterAll(() => {
  if (realElement) {
    Object.defineProperty(globalThis, "Element", realElement);
  } else {
    Reflect.deleteProperty(globalThis, "Element");
  }
});

describe("menuIconOf", () => {
  test("a move or bring shows the role moved to", () => {
    expect(menuIconOf({ kind: "move", role: "tank" })).toEqual({
      role: "tank",
      iconName: "edit"
    });
    expect(menuIconOf({ kind: "bring", role: "healer" })).toEqual({
      role: "healer",
      iconName: "edit"
    });
  });

  test("other actions show a named icon and no role", () => {
    expect(menuIconOf({ kind: "sit" })).toEqual({
      role: null,
      iconName: "out"
    });
    expect(menuIconOf({ kind: "group", party: 2 }).iconName).toBe("raid");
    expect(menuIconOf({ kind: "swap", with: "a" }).iconName).toBe("users");
    expect(menuIconOf({ kind: "clear" }).iconName).toBe("undo");
  });
});

describe("isInsideMenuArea", () => {
  test("is true for an element inside the menu area", () => {
    expect(isInsideMenuArea(new FakeElement(MENU_AREA))).toBe(true);
  });

  test("is false outside it, for non-elements and for null", () => {
    expect(isInsideMenuArea(new FakeElement(".other"))).toBe(false);
    expect(isInsideMenuArea(new EventTarget())).toBe(false);
    expect(isInsideMenuArea(null)).toBe(false);
  });
});

describe("detailLine", () => {
  test("shows the one line and keeps the boss-by-boss lines for the tooltip", () => {
    expect(
      detailLine("Leaves each a tank short", [
        "leaves 1 tank of 2 needed",
        "Amethrax: leaves 0 tanks of 1 needed"
      ])
    ).toEqual({
      text: "Leaves each a tank short",
      title: "leaves 1 tank of 2 needed\nAmethrax: leaves 0 tanks of 1 needed"
    });
  });

  test("is nothing when there is no line to show", () => {
    expect(detailLine(null, [])).toBeNull();
  });
});
