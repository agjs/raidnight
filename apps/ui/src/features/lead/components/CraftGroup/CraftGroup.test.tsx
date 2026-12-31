import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { ICraftOption } from "@/features/lead/Lead.types";
import { CartContext } from "@/features/lead/components/CraftCart/CraftCart.context";
import { CraftGroupView } from "@/features/lead/components/CraftGroup/CraftGroup";
import type { TCraftGroupSource } from "@/features/lead/components/CraftGroup/CraftGroup.types";
import {
  briefTextOf,
  countTextOf,
  endOf,
  groupViewOf,
  iconNameOf,
  noteTextOf,
  originOf
} from "@/features/lead/components/CraftGroup/CraftGroup.utils";

const OPTION: ICraftOption = {
  name: "Flask of Titans",
  best: true,
  icon: null,
  use: "Increases stamina by 40. Lasts an hour.",
  type: "Flasks",
  rarity: null,
  lines: [],
  needs: [],
  makes: null,
  skill: null,
  craft: "Alchemy",
  from: null,
  makers: [{ characterId: "1", name: "Ada", surname: "Stone", cls: "Mage" }]
};

const GROUP: TCraftGroupSource = {
  key: "flask",
  label: "Flasks",
  rows: [
    { note: "a stand-in works too", options: [OPTION] },
    { note: null, options: [] }
  ]
};

describe("CraftGroupView", () => {
  test("places the cart after the makers on both the main recipe and its alternatives", () => {
    const alt = { ...OPTION, name: "Tonic", best: false };
    const view = groupViewOf({
      ...GROUP,
      rows: [{ note: null, options: [OPTION, alt] }]
    });
    const action = () => ({ count: 0, add: () => undefined });
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <CartContext.Provider value={action}>
          <CraftGroupView view={view} />
        </CartContext.Provider>
      </MemoryRouter>
    );

    expect(html.match(/>Ada<\/a>|Add [^"]+ to cart/g)).toEqual([
      ">Ada</a>",
      "Add Flask of Titans to cart",
      ">Ada</a>",
      "Add Tonic to cart"
    ]);
  });

  test("shows the group header, the item, its maker and the note", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <CraftGroupView view={groupViewOf(GROUP)} />
      </MemoryRouter>
    );

    expect(html).toMatch(/<h3[^>]*>Flasks<\/h3>/);
    expect(html).toContain("1 of 1 made here");
    expect(html).toContain("Flask of Titans");
    expect(html).toContain(">Ada</a>");
    expect(html).toContain("A stand-in works too");
    expect(html).not.toContain("cg-alts");
  });
});

describe("CraftGroup helpers", () => {
  test("names the profession icon for each group, with a fallback", () => {
    expect(iconNameOf("weapon")).toBe("Blacksmithing");
    expect(iconNameOf("unknown")).toBe("Alchemy");
  });

  test("counts only crafted items that someone here makes", () => {
    expect(countTextOf(GROUP)).toBe("1 of 1 made here");
    expect(countTextOf({ key: "misc", label: "Misc", rows: [] })).toBeNull();
  });

  test("says where an item nobody crafts comes from", () => {
    expect(originOf("Drops from Ragnaros")).toBe("Drops");
    expect(originOf("Vendor in Shattrath")).toBe("Vendor");
    expect(originOf("Quest reward")).toBe("Quest");
    expect(originOf(null)).toBe("Not crafted");
  });

  test("shows nothing at the row end for a stand-in nobody here makes", () => {
    expect(endOf({ ...OPTION, makers: [] }, true).kind).toBe("none");
    expect(endOf({ ...OPTION, makers: [] }, false).kind).toBe("nobody");
    expect(
      endOf({ ...OPTION, craft: null, makers: [], from: "Drops" }, false).kind
    ).toBe("tag");
  });

  test("writes the enchant line as its kind and use, and drops an empty line", () => {
    expect(
      briefTextOf({ ...OPTION, type: "Enchant", use: "Adds 10 armor." }, true)
    ).toBe("Enchant: Adds 10 armor.");
    expect(briefTextOf({ ...OPTION, use: null }, false)).toBe("");
  });

  test("capitalises a note", () => {
    expect(noteTextOf("swap freely")).toBe("Swap freely");
    expect(noteTextOf(null)).toBeNull();
  });
});
