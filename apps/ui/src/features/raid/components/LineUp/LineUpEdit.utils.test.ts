import { describe, expect, test } from "bun:test";

import type { ILineUpDropContext } from "@/features/raid/components/LineUp/LineUpEdit.types";
import {
  breaksSuffix,
  dropMessage,
  dropResult,
  fullGroupMessage,
  lowerFirst,
  moveMessage,
  sentence,
  shortBreaks
} from "@/features/raid/components/LineUp/LineUpEdit.utils";

const leader: ILineUpDropContext = {
  id: "a",
  role: "leader",
  slot: "melee",
  partyNumber: 1
};
const helper: ILineUpDropContext = { ...leader, role: "helper" };
const none = { kind: "none" } as const;

describe("lineUpEdit text", () => {
  test("makes a sentence without doubling punctuation", () => {
    expect(sentence("leaves 1 healer")).toBe("Leaves 1 healer.");
    expect(sentence("why?")).toBe("Why?");
  });

  test("lowers the first letter", () => {
    expect(lowerFirst("Bring In")).toBe("bring In");
    expect(lowerFirst("")).toBe("");
  });

  test("joins the breaks", () => {
    expect(breaksSuffix([])).toBe("");
    expect(breaksSuffix(["a", "b"])).toBe(" A; b.");
  });

  test("shortens several breaks to the first and a count", () => {
    expect(shortBreaks(["no tank; no heal"])).toBe("No tank; no heal.");
    expect(shortBreaks(["no tank; detail", "b", "c"])).toBe("No tank · 2 more");
  });

  test("explains a full group", () => {
    expect(fullGroupMessage(2, "Jaina")).toBe(
      "Group 2 is full: drop Jaina on the player to swap with."
    );
  });

  test("names who moved, or the mover when nothing is listed", () => {
    const result = { changed: [], breaks: [], skipped: [], undo: [] };

    expect(dropMessage(result, "Jaina", "Onyxia")).toBe(
      "Jaina moved on Onyxia."
    );
    expect(
      dropMessage(
        {
          ...result,
          changed: [
            { characterId: "1", name: "A" },
            { characterId: "2", name: "B" }
          ],
          breaks: ["no tank"]
        },
        "Jaina",
        "Onyxia"
      )
    ).toBe("A and B moved on Onyxia. No tank.");
  });

  test("words swaps and other moves", () => {
    expect(moveMessage("Sit out", false, "Jaina", "Onyxia", [])).toBe(
      "Jaina: sit out on Onyxia."
    );
    expect(
      moveMessage("Swap A and B", true, "Jaina", "Onyxia", ["no tank"])
    ).toBe("Swap A and B on Onyxia. No tank.");
  });
});

describe("dropResult", () => {
  test("ignores a drop on yourself or your own group", () => {
    expect(dropResult({ kind: "player", id: "a" }, leader)).toEqual(none);
    expect(
      dropResult(
        { kind: "player", id: "b", party: { number: 1, full: false } },
        leader
      )
    ).toEqual(none);
    expect(
      dropResult({ kind: "party", number: 1, full: false }, leader)
    ).toEqual(none);
  });

  test("moves to another group through a player, swapping when full", () => {
    expect(
      dropResult(
        { kind: "player", id: "b", party: { number: 2, full: false } },
        helper
      )
    ).toEqual({ kind: "change", action: { kind: "group", party: 2 } });
    expect(
      dropResult(
        { kind: "player", id: "b", party: { number: 2, full: true } },
        helper
      )
    ).toEqual({
      kind: "change",
      action: { kind: "group", party: 2, swapWith: "b" }
    });
  });

  test("lets only leaders swap players", () => {
    expect(dropResult({ kind: "player", id: "b" }, leader)).toEqual({
      kind: "change",
      action: { kind: "swap", with: "b" }
    });
    expect(dropResult({ kind: "player", id: "b" }, helper)).toEqual(none);
  });

  test("refuses a full group", () => {
    expect(
      dropResult({ kind: "party", number: 3, full: true }, leader)
    ).toEqual({ kind: "full", number: 3 });
    expect(
      dropResult({ kind: "party", number: 3, full: false }, helper)
    ).toEqual({ kind: "change", action: { kind: "group", party: 3 } });
  });

  test("a drop on a row of the line-up places the player there, unless they already play in it", () => {
    expect(dropResult({ kind: "role", group: "tank" }, leader)).toEqual({
      kind: "change",
      action: { kind: "place", group: "tank" }
    });
    expect(
      dropResult({ kind: "role", group: "healer" }, { ...leader, slot: "out" })
    ).toEqual({ kind: "change", action: { kind: "place", group: "healer" } });
    expect(dropResult({ kind: "role", group: "damage" }, leader)).toEqual(none);
    expect(
      dropResult(
        { kind: "role", group: "damage" },
        { ...leader, slot: "ranged" }
      )
    ).toEqual(none);
    expect(dropResult({ kind: "role", group: "tank" }, helper)).toEqual(none);
  });

  test("sits a player out once, and never for helpers", () => {
    expect(dropResult({ kind: "out" }, leader)).toEqual({
      kind: "change",
      action: { kind: "sit" }
    });
    expect(dropResult({ kind: "out" }, { ...leader, slot: "out" })).toEqual(
      none
    );
    expect(dropResult({ kind: "out" }, helper)).toEqual(none);
  });
});
