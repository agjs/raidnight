import { describe, expect, test } from "bun:test";

import type { ICraftOption } from "@/features/lead/Lead.types";
import {
  ALT_ICON_SIZE,
  COPY,
  GROUP_ICON_FALLBACK,
  MAIN_ICON_SIZE
} from "@/features/lead/components/CraftGroup/CraftGroup.constants";
import type { TCraftGroupSource } from "@/features/lead/components/CraftGroup/CraftGroup.types";
import {
  briefTextOf,
  countTextOf,
  endOf,
  groupViewOf,
  iconNameOf,
  isFilled,
  noteTextOf,
  optionViewOf,
  originOf,
  rowsOf,
  tipOf
} from "@/features/lead/components/CraftGroup/CraftGroup.utils";

const option: ICraftOption = {
  name: "Elixir",
  best: true,
  icon: null,
  use: "Use: Restores health. Lasts an hour.",
  type: "Elixirs",
  craft: "Alchemy",
  from: null,
  rarity: null,
  lines: [],
  needs: [],
  makes: null,
  skill: null,
  makers: []
};

const maker = { characterId: "c1", name: "Ada", surname: "Oak", cls: "Mage" };

const group: TCraftGroupSource = {
  key: "flask",
  label: "Flasks",
  rows: [
    {
      note: "take two",
      options: [
        { ...option, makers: [maker] },
        { ...option, name: "Other" }
      ]
    },
    { note: null, options: [{ ...option, name: "Third" }] },
    { note: null, options: [] }
  ]
};

describe("isFilled", () => {
  test("rejects empty values", () => {
    expect(isFilled("x")).toBe(true);
    expect(isFilled("")).toBe(false);
    expect(isFilled(null)).toBe(false);
    expect(isFilled(undefined)).toBe(false);
  });
});

describe("originOf", () => {
  test("words where an item comes from", () => {
    expect(originOf("Boss Drop")).toBe("Drops");
    expect(originOf("Vendor in town")).toBe("Vendor");
    expect(originOf("The long road")).toBe("Quest");
    expect(originOf("")).toBe("Not crafted");
    expect(originOf(null)).toBe("Not crafted");
  });
});

describe("endOf", () => {
  test("lists makers when there are some", () => {
    expect(endOf({ ...option, makers: [maker] }, false)).toMatchObject({
      kind: "makers",
      makers: [maker]
    });
  });

  test("tags an item nobody crafts with its origin", () => {
    expect(
      endOf({ ...option, craft: null, from: "Vendor" }, false)
    ).toMatchObject({ kind: "tag", label: "Vendor", title: "Vendor" });
  });

  test("notes a missing maker unless quiet", () => {
    expect(endOf(option, false)).toMatchObject({
      kind: "nobody",
      label: COPY.nobodyHere
    });
    expect(endOf(option, true).kind).toBe("none");
  });
});

describe("tipOf", () => {
  test("adds the enchant flag to the option", () => {
    expect(tipOf(option, true)).toEqual({ ...option, enchant: true });
  });
});

describe("optionViewOf", () => {
  test("builds a view from the option and its slot", () => {
    const view = optionViewOf(option, {
      key: "k",
      enchant: false,
      stand: "Enchanting",
      iconSize: 12,
      quiet: true
    });

    expect(view).toMatchObject({
      key: "k",
      craft: "Alchemy",
      stand: "Enchanting",
      iconSize: 12
    });
    expect(view.end.kind).toBe("none");
  });
});

describe("noteTextOf", () => {
  test("capitalises a note and drops an empty one", () => {
    expect(noteTextOf("take two")).toBe("Take two");
    expect(noteTextOf("")).toBeNull();
    expect(noteTextOf(null)).toBeNull();
  });
});

describe("briefTextOf", () => {
  test("shows the use, or kind and use for enchants", () => {
    expect(briefTextOf(option, false)).toBe("Restores health");
    expect(briefTextOf(option, true)).toBe(
      "Elixirs: Use: Restores health. Lasts an hour."
    );
    expect(briefTextOf({ ...option, use: null }, true)).toBe("");
  });
});

describe("rowsOf", () => {
  test("splits each row into main and stand-ins, skipping empty rows", () => {
    const rows = rowsOf(group);

    expect(rows).toHaveLength(2);
    expect(rows[0]?.main.iconSize).toBe(MAIN_ICON_SIZE);
    expect(rows[0]?.alts.map((alt) => alt.key)).toEqual(["Other"]);
    expect(rows[0]?.alts[0]?.iconSize).toBe(ALT_ICON_SIZE);
    expect(rows[0]?.noteText).toBe("Take two");
    expect(rows[1]?.alts).toEqual([]);
  });

  test("gives enchant rows the enchanting stand", () => {
    const [row] = rowsOf({ ...group, key: "enchant" });

    expect(row?.main.stand).toBe("Enchanting");
    expect(row?.main.tip.enchant).toBe(true);
  });
});

describe("countTextOf", () => {
  test("counts crafted rows that someone here makes", () => {
    expect(countTextOf(group)).toBe(`1 of 2${COPY.madeHere}`);
    expect(countTextOf({ ...group, rows: [] })).toBeNull();
  });
});

describe("iconNameOf", () => {
  test("falls back for an unknown group", () => {
    expect(iconNameOf("food")).toBe("Cooking");
    expect(iconNameOf("nope")).toBe(GROUP_ICON_FALLBACK);
  });
});

describe("groupViewOf", () => {
  test("assembles the group", () => {
    const view = groupViewOf(group);

    expect(view).toMatchObject({
      key: "flask",
      label: "Flasks",
      iconName: "Alchemy",
      countText: `1 of 2${COPY.madeHere}`
    });
    expect(view.rows).toHaveLength(2);
  });
});
