import { describe, expect, test } from "bun:test";

import type { IMember } from "@/lib/community/Community.types";
import type { IItem } from "@/lib/loot/loot.types";

import {
  lostReservesText,
  membersMatching,
  membersWhoCanUse,
  whoIsToldText
} from "@/features/raid/components/HoldDialog/HoldDialog.utils";

const mage: IMember = {
  id: "c1",
  userId: "u1",
  name: "Jaina",
  cls: "Mage",
  attended: 0,
  of: 0,
  noShows: 0,
  benched: 0,
  gear: 0,
  standing: "New",
  role: "Member",
  pin: null
};
const shaman: IMember = { ...mage, id: "c2", name: "Thrall", cls: "Shaman" };

const item: IItem = {
  id: 1,
  name: "Staff",
  quality: "epic",
  slot: "Two-hand",
  type: null,
  ilvl: null,
  classes: ["mage"],
  bind: null,
  set: null,
  stats: {},
  level: null
};

describe("holdDialog utils", () => {
  test("keeps the classes that can use the item", () => {
    expect(membersWhoCanUse([mage, shaman], item)).toEqual([mage]);
    expect(membersWhoCanUse([mage, shaman], { ...item, classes: [] })).toEqual([
      mage,
      shaman
    ]);
  });

  test("matches names, ignoring case and outer spaces", () => {
    expect(membersMatching([mage, shaman], " THR ")).toEqual([shaman]);
    expect(membersMatching([mage, shaman], "")).toEqual([mage, shaman]);
    expect(membersMatching([mage], "zzz")).toEqual([]);
  });

  test("says who loses a reserve", () => {
    expect(lostReservesText(0)).toBe("Nobody has reserved it.");
    expect(lostReservesText(1)).toBe("1 player loses their reserve on it.");
    expect(lostReservesText(3)).toBe("3 players lose their reserve on it.");
  });

  test("says who is told", () => {
    expect(whoIsToldText(true)).toBe("Everyone in this raid is told.");
    expect(whoIsToldText(false)).toBe("The players who reserved it are told.");
  });
});
