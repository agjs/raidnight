import { describe, expect, test } from "bun:test";

import type { IWanted } from "@/features/communities/Communities.types";
import {
  isSameRecruiting,
  levelOf,
  shortTextOf,
  withLevel
} from "@/features/communities/components/Recruiting/Recruiting.utils";

const LIST: IWanted[] = [
  { cls: "Priest", group: "healer", level: "wanted" },
  { cls: "Druid", group: "tank", level: "welcome" }
];

describe("the list of who is looked for", () => {
  test("a class and role is set, changed and taken off", () => {
    expect(levelOf(LIST, "Priest", "healer")).toBe("wanted");
    expect(levelOf(LIST, "Priest", "damage")).toBeNull();
    const changed = withLevel(LIST, "Priest", "healer", "welcome");

    expect(levelOf(changed, "Priest", "healer")).toBe("welcome");
    expect(changed).toHaveLength(2);
    expect(withLevel(LIST, "Priest", "healer", null)).toHaveLength(1);
  });

  test("the order does not make a list different", () => {
    expect(isSameRecruiting(LIST, LIST.toReversed())).toBe(true);
    expect(isSameRecruiting(LIST, LIST.slice(1))).toBe(false);
    expect(
      isSameRecruiting(LIST, withLevel(LIST, "Druid", "tank", "wanted"))
    ).toBe(false);
  });
});

test("what the raids are short of reads as a sentence", () => {
  expect(shortTextOf([])).toBeNull();
  expect(shortTextOf([{ group: "tank", short: 1 }])).toBe("1 tank");
  expect(
    shortTextOf([
      { group: "tank", short: 1 },
      { group: "healer", short: 2 },
      { group: "damage", short: 7 }
    ])
  ).toBe("1 tank, 2 healers and 7 damage");
});
