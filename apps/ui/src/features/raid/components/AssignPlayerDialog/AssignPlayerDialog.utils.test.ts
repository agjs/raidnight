import { describe, expect, test } from "bun:test";

import type { IAssignable } from "@/features/raid/Raid.types";
import {
  filterByName,
  metaOf,
  noteOf,
  openPlaceLabel,
  placeLine
} from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog.utils";

const JORAH: IAssignable = {
  characterId: "c-1",
  name: "Jorah",
  cls: "Shaman",
  role: "healer",
  listed: true
};
const ALDER: IAssignable = {
  characterId: "c-2",
  name: "Alder",
  cls: "Paladin",
  role: "healer",
  listed: false
};

describe("which place is being filled", () => {
  test("a row of the line-up, or an in-game group, on the boss shown", () => {
    expect(placeLine({ group: "healer" }, "Chillhowl")).toBe(
      "Healer on Chillhowl"
    );
    expect(placeLine({ party: 2 }, "Chillhowl")).toBe("Group 2 on Chillhowl");
  });

  test("the open place says what a press does", () => {
    expect(openPlaceLabel({ group: "healer" })).toBe(
      "Sign up a player as healer"
    );
    expect(openPlaceLabel({ party: 3 })).toBe("Sign up a player in group 3");
  });
});

describe("a member who can be put there", () => {
  test("shows class and role, and says when the role is not one they listed", () => {
    expect(metaOf(JORAH)).toBe("Shaman · healer");
    expect(metaOf(ALDER)).toBe("Paladin · healer, not a role they listed");
  });

  test("typing filters by name, whatever the case", () => {
    expect(filterByName([JORAH, ALDER], "")).toEqual([JORAH, ALDER]);
    expect(filterByName([JORAH, ALDER], " ALD ")).toEqual([ALDER]);
    expect(filterByName([JORAH, ALDER], "zz")).toEqual([]);
  });
});

describe("the line shown in place of the list", () => {
  test("loading, failed, nobody to sign up, no match, or nothing", () => {
    const state = { isPending: false, isError: false, total: 2, shown: 2 };

    expect(noteOf({ ...state, isPending: true })).toBe("Finding players");
    expect(noteOf({ ...state, isError: true })).toBe(
      "Could not load the players."
    );
    expect(noteOf({ ...state, total: 0, shown: 0 })).toBe(
      "Everyone who can play here is signed up."
    );
    expect(noteOf({ ...state, shown: 0 })).toBe("No player by that name.");
    expect(noteOf(state)).toBeNull();
  });
});
