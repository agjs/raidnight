import { describe, expect, test } from "bun:test";
import {
  assignedRecord,
  assignedSummary,
  assignedText,
  isListed,
  orderAssignable,
  roleIn,
} from "../../../src/api/assign/assign.utils";
import { type ICharacterRow } from "../../../src/api/raids";

const paladin: ICharacterRow = {
  id: "c-1",
  userId: "u-1",
  userName: "Alder",
  timeZone: "UTC",
  firstName: "Alder",
  surname: "",
  region: "eu",
  faction: "alliance",
  cls: "Paladin",
  mainRole: "tank",
  secondRole: "melee",
  switchOk: true,
  spec: "Protection",
  secondSpec: "Retribution",
  gearScore: null,
  talents: null,
  corePin: null,
};
const hunter: ICharacterRow = {
  ...paladin,
  id: "c-2",
  firstName: "Bram",
  cls: "Hunter",
  mainRole: "ranged",
  secondRole: null,
  switchOk: false,
};

describe("the role a player would play in a row of the line-up", () => {
  test("a role they listed there, else the one their class plays there, else none", () => {
    expect(roleIn(paladin, "tank")).toBe("tank");
    expect(roleIn(paladin, "damage")).toBe("melee");
    expect(roleIn(paladin, "healer")).toBe("healer");
    expect(roleIn(hunter, "damage")).toBe("ranged");
    expect(roleIn(hunter, "healer")).toBeUndefined();
  });

  test("without a row it is their main role", () => {
    expect(roleIn(paladin, undefined)).toBe("tank");
    expect(roleIn(hunter, undefined)).toBe("ranged");
  });

  test("a role is listed only when the player put it down themself", () => {
    expect(isListed(paladin, "tank")).toBe(true);
    expect(isListed(paladin, "melee")).toBe(true);
    expect(isListed(paladin, "healer")).toBe(false);
  });
});

describe("the list a leader picks from", () => {
  test("those who listed the role come first, then by name", () => {
    const player = (name: string, listed: boolean) => ({
      characterId: name,
      name,
      cls: "Paladin",
      role: "healer" as const,
      listed,
    });

    expect(
      orderAssignable([
        player("Solenne", false),
        player("Varro", true),
        player("Alder", false),
        player("Jorah", true),
      ]).map((entry) => entry.name)
    ).toEqual(["Jorah", "Varro", "Alder", "Solenne"]);
  });
});

describe("the words of a leader's sign-up", () => {
  test("the player is told who, which raid, the role, and that they can say no", () => {
    expect(
      assignedText({ by: "Vexa", raidName: "The Barrow Deeps", role: "healer" })
    ).toBe(
      "Vexa signed you up for The Barrow Deeps as healer. Can't make it? Say so below."
    );
  });

  test("the leader reads one line", () => {
    expect(assignedSummary("Bram", "healer")).toBe(
      "Bram is in as healer and has been told."
    );
  });

  test("the record says a leader signed them up", () => {
    expect(
      assignedRecord({
        name: "Bram",
        by: "Vexa",
        raidName: "The Barrow Deeps",
        role: "ranged",
      })
    ).toEqual({
      title: "Bram was signed up for The Barrow Deeps by Vexa",
      rules: [
        "Signed up by a leader, as ranged",
        "The player was told and can still say they can't make it",
      ],
      signedUpBy: "Vexa",
      role: "ranged",
    });
  });
});
