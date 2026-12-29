import { describe, expect, test } from "bun:test";

import type { IRecordTableRow } from "@/features/raid/components/RecordTable/RecordTable.types";
import {
  nextSort,
  sortRows,
  toLines
} from "@/features/raid/components/RecordTable/RecordTable.utils";

function row(name: string, amount: number, deaths: number): IRecordTableRow {
  return {
    key: name,
    player: { name, cls: null, characterId: null },
    amount,
    rate: amount / 100,
    taken: 0,
    deaths
  };
}

const rows = [row("Vexa", 900_000, 0), row("Brakk", 450_000, 2)];
const names = (sorted: IRecordTableRow[]) =>
  sorted.map((entry) => entry.player.name);

describe("sortRows", () => {
  test("orders by a number, either way, and by name", () => {
    expect(
      names(sortRows(rows, { column: "deaths", direction: "down" }))
    ).toEqual(["Brakk", "Vexa"]);
    expect(
      names(sortRows(rows, { column: "amount", direction: "up" }))
    ).toEqual(["Brakk", "Vexa"]);
    expect(
      names(sortRows(rows, { column: "name", direction: "down" }))
    ).toEqual(["Vexa", "Brakk"]);
  });
});

describe("nextSort", () => {
  test("starts a number at the largest and a name at A, and turns on a second press", () => {
    const byAmount = { column: "amount", direction: "down" } as const;

    expect(nextSort(byAmount, "rate")).toEqual({
      column: "rate",
      direction: "down"
    });
    expect(nextSort(byAmount, "amount")).toEqual({
      column: "amount",
      direction: "up"
    });
    expect(nextSort(byAmount, "name")).toEqual({
      column: "name",
      direction: "up"
    });
  });
});

describe("toLines", () => {
  test("writes compact numbers, the share of the largest, and nothing for a zero", () => {
    expect(toLines(rows)).toEqual([
      {
        key: "Vexa",
        player: { name: "Vexa", cls: null, characterId: null },
        amount: "900k",
        share: 1,
        rate: "9,000",
        taken: "",
        deaths: ""
      },
      {
        key: "Brakk",
        player: { name: "Brakk", cls: null, characterId: null },
        amount: "450k",
        share: 0.5,
        rate: "4,500",
        taken: "",
        deaths: "2"
      }
    ]);
  });

  test("gives no share when nobody did anything", () => {
    expect(toLines([row("Vexa", 0, 0)])[0]?.share).toBe(0);
  });
});
