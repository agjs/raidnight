import { describe, expect, test } from "bun:test";
import {
  countWords,
  linesOrCounted,
  listWords,
  namedOrCounted,
  shareWords,
} from "../../../src/lib/words/words";

describe("words", () => {
  test("a list reads as words", () => {
    expect(listWords([])).toBe("");
    expect(listWords(["Ann"])).toBe("Ann");
    expect(listWords(["Ann", "Bo"])).toBe("Ann and Bo");
    expect(listWords(["Ann", "Bo", "Cy"])).toBe("Ann, Bo and Cy");
  });

  test("a count takes the singular for one", () => {
    expect(countWords(1, "boss", "bosses")).toBe("1 boss");
    expect(countWords(8, "boss", "bosses")).toBe("8 bosses");
    expect(countWords(0, "boss", "bosses")).toBe("0 bosses");
  });

  test("up to three things are named, more are counted", () => {
    expect(namedOrCounted(["Ann"], "player", "players")).toBe("Ann");
    expect(namedOrCounted(["Ann", "Bo", "Cy"], "player", "players")).toBe(
      "Ann, Bo and Cy"
    );
    expect(
      namedOrCounted(["Ann", "Bo", "Cy", "Dee"], "player", "players")
    ).toBe("4 players");
  });

  test("a share is named when small, 'all' when whole, otherwise 'n of m'", () => {
    const bosses = Array.from({ length: 13 }, (_, index) => `Boss ${index}`);

    expect(shareWords(bosses, 13, "bosses")).toBe("all 13 bosses");
    expect(shareWords(bosses.slice(0, 11), 13, "bosses")).toBe(
      "11 of 13 bosses"
    );
    expect(shareWords(bosses.slice(0, 2), 13, "bosses")).toBe(
      "Boss 0 and Boss 1"
    );
    // a raid of one boss names it instead of saying "all 1 bosses"
    expect(shareWords(["Onyxia"], 1, "bosses")).toBe("Onyxia");
  });

  test("more than three lines become one counted line", () => {
    const counted = (count: number) => `${count} items are held`;

    expect(linesOrCounted(["a", "b", "c"], counted)).toEqual(["a", "b", "c"]);
    expect(linesOrCounted(["a", "b", "c", "d"], counted)).toEqual([
      "4 items are held",
    ]);
    expect(linesOrCounted([], counted)).toEqual([]);
  });
});
