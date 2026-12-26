import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CraftingView } from "@/features/lead/components/Crafting/Crafting";
import type { ICraftingView } from "@/features/lead/components/Crafting/Crafting.types";
import {
  countOf,
  mineKeysOf,
  splitKey,
  titleOf
} from "@/features/lead/components/Crafting/Crafting.utils";

const NOOP = () => undefined;

const BASE: ICraftingView = {
  find: "",
  onFindChange: NOOP,
  picks: [
    { key: "mage/fire", title: "Fire", cls: "Mage", isOn: true, onSelect: NOOP }
  ],
  professions: [
    {
      key: "Alchemy",
      name: "Alchemy",
      detail: "2 recipes · 1 player",
      isOn: false,
      onSelect: NOOP
    }
  ],
  content: { kind: "groups", nobodyText: null, groups: [] }
};

describe("CraftingView", () => {
  test("shows the player's list, the professions, and the search", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <CraftingView view={BASE} />
      </MemoryRouter>
    );

    expect(html).toContain("Find any recipe");
    expect(html).toContain("Everything made here");
    expect(html).toContain("2 recipes · 1 player");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("decoration-brass");
  });

  test("shows the nobody line when no recipe is known yet", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <CraftingView
          view={{
            ...BASE,
            content: {
              kind: "groups",
              nobodyText: "Nobody's recipes are known yet.",
              groups: []
            }
          }}
        />
      </MemoryRouter>
    );

    expect(html).toMatch(
      /<p[^>]*>.*Nobody&#x27;s recipes are known yet\.<\/p>/
    );
  });

  test("shows the search's no-match line for an empty result", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <CraftingView
          view={{
            ...BASE,
            content: {
              kind: "recipes",
              title: "Recipes",
              countText: "0 recipes",
              emptyText: "Nobody whose recipes we know makes that.",
              recipes: []
            }
          }}
        />
      </MemoryRouter>
    );

    expect(html).toContain("0 recipes");
    expect(html).toContain("Nobody whose recipes we know makes that.");
  });
});

describe("Crafting helpers", () => {
  test("splits a list key into its class and spec", () => {
    expect(splitKey("mage/fire_mage")).toEqual({
      cls: "mage",
      name: "fire_mage"
    });
    expect(titleOf("fire_mage")).toBe("Fire Mage");
  });

  test("writes a count with the right plural", () => {
    expect(countOf(1, "recipe")).toBe("1 recipe");
    expect(countOf(3, "recipe")).toBe("3 recipes");
  });

  test("keeps the spec's own list when the player has none", () => {
    const guide = { spec: "mage/fire", yours: null, second: null } as const;

    expect(
      mineKeysOf({
        ...guide,
        specs: [],
        players: 0,
        known: 0,
        source: "",
        fetched: "",
        groups: [],
        professions: []
      })
    ).toEqual(["mage/fire"]);
  });
});
