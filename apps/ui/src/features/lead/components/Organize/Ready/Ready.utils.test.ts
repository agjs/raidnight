import { describe, expect, test } from "bun:test";

import { READY_COPY } from "@/features/lead/components/Organize/Organize.constants";
import type { IReadinessPlayer } from "@/features/lead/components/Organize/Organize.types";
import {
  readyRows,
  readyState,
  readyView,
  sharedFlags
} from "@/features/lead/components/Organize/Ready/Ready.utils";

const player = (
  id: string,
  flags: string[],
  benched = false
): IReadinessPlayer => ({
  characterId: id,
  name: id,
  cls: "Mage",
  role: "ranged",
  benched,
  gear: null,
  flags
});

const three = [
  player("a", ["No flask", "No food"]),
  player("b", ["No flask"]),
  player("c", ["No flask"])
];

describe("sharedFlags", () => {
  test("needs more than two players", () => {
    expect(sharedFlags(three)).toEqual(["No flask"]);
    expect(sharedFlags(three.slice(0, 2))).toEqual([]);
    expect(sharedFlags([])).toEqual([]);
  });
});

describe("readyRows", () => {
  test("leaves out shared flags and players with nothing else", () => {
    expect(readyRows(three, ["No flask"])).toEqual([
      {
        key: "a",
        name: "a",
        cls: "Mage",
        role: "ranged",
        flags: "No food"
      }
    ]);
  });

  test("blanks an unknown class or role", () => {
    const [row] = readyRows(
      [{ ...player("x", ["One", "Two"]), cls: "Bard", role: "out" }],
      []
    );

    expect(row).toMatchObject({ cls: null, role: null, flags: "One · Two" });
  });
});

describe("readyState", () => {
  const text = (players: number, shared: string[], rows: number): string =>
    readyState(players, shared, rows)
      .map((part) => part.text)
      .join("");

  test("covers empty and ready line-ups", () => {
    expect(text(0, [], 0)).toBe(READY_COPY.shows);
    expect(text(3, [], 0)).toBe(READY_COPY.looksReady);
  });

  test("says what everyone shares and who stands out", () => {
    expect(text(3, ["No flask"], 0)).toBe(
      `${READY_COPY.everyone} no flask. ${READY_COPY.nothingElse}`
    );
    expect(text(3, [], 1)).toBe(
      `1 of 3 ${READY_COPY.has} ${READY_COPY.somethingMore}`
    );
    expect(text(3, [], 2)).toBe(
      `2 of 3 ${READY_COPY.have} ${READY_COPY.somethingMore}`
    );
  });
});

describe("readyView", () => {
  test("ignores benched players", () => {
    const view = readyView([...three, player("d", [], true)]);

    expect(view.rows.map((row) => row.key)).toEqual(["a"]);
    expect(view.hasRows).toBe(true);
    expect(view.how).toBe(READY_COPY.plainFacts);
  });

  test("has no explanation with nobody in", () => {
    const view = readyView([]);

    expect(view.how).toBeNull();
    expect(view.hasRows).toBe(false);
  });
});
