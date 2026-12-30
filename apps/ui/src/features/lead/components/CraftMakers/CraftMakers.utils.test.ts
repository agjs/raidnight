import { describe, expect, test } from "bun:test";

import { classColour } from "@/lib/game/classes";

import {
  COPY,
  MAKERS_SHOWN
} from "@/features/lead/components/CraftMakers/CraftMakers.constants";
import {
  buildMakersView,
  classNameOf,
  colourOf,
  linkOf,
  toggleLabelOf,
  visibleMakers
} from "@/features/lead/components/CraftMakers/CraftMakers.utils";

const maker = { characterId: "c1", name: "Ada", surname: "Oak", cls: "Mage" };
const makers = Array.from({ length: MAKERS_SHOWN + 2 }, (_, index) => ({
  ...maker,
  characterId: `c${String(index)}`
}));
const onToggle = (): void => undefined;

describe("colourOf", () => {
  test("colours known classes only", () => {
    expect(colourOf("Mage")).toBe(classColour("Mage"));
    expect(colourOf("Bard")).toBeUndefined();
  });
});

describe("linkOf", () => {
  test("names the other character while linking to the community profile", () => {
    expect(linkOf({ ...maker, altName: "Willow" })).toMatchObject({
      name: "Ada (Willow)",
      to: "/player/ada-oak"
    });
  });

  test("links a maker to their page", () => {
    expect(linkOf(maker)).toEqual({
      key: "c1",
      to: "/player/ada-oak",
      name: "Ada",
      colour: classColour("Mage")
    });
  });
});

describe("classNameOf", () => {
  test("adds all when expanded", () => {
    expect(classNameOf(true).split(" ")).toContain("max-w-[70%]!");
    expect(classNameOf(false).split(" ")).not.toContain("max-w-[70%]!");
  });
});

describe("toggleLabelOf", () => {
  test("offers more or fewer", () => {
    expect(toggleLabelOf(true, 2)).toBe(COPY.showFewer);
    expect(toggleLabelOf(false, 2)).toBe(
      `${COPY.morePrefix}2${COPY.moreSuffix}`
    );
  });
});

describe("visibleMakers", () => {
  test("cuts the list unless expanded", () => {
    expect(visibleMakers(makers, false)).toHaveLength(MAKERS_SHOWN);
    expect(visibleMakers(makers, true)).toHaveLength(makers.length);
  });
});

describe("buildMakersView", () => {
  test("flags that more are hidden", () => {
    const view = buildMakersView(makers, false, onToggle);

    expect(view.hasMore).toBe(true);
    expect(view.links).toHaveLength(MAKERS_SHOWN);
    expect(view.onToggle).toBe(onToggle);
  });

  test("has no more for a short list", () => {
    const view = buildMakersView([maker], false, onToggle);

    expect(view.hasMore).toBe(false);
    expect(view.links).toHaveLength(1);
  });
});
