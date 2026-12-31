import { describe, expect, test } from "bun:test";

import type { IRecordRow } from "@/features/raid/Raid.record.types";
import {
  coverText,
  deathsCoverText,
  toNumbersView
} from "@/features/raid/components/RecordNumbers/RecordNumbers.utils";

function row(name: string, damage: number, healing: number): IRecordRow {
  return {
    key: name,
    player: { name, cls: null, characterId: null },
    damage,
    dps: damage / 100,
    healing,
    hps: healing / 100,
    taken: 5,
    deaths: 0
  };
}

const rows = [
  row("Vexa", 900, 20),
  row("Mendra", 70, 660),
  row("Brakk", 430, 30)
];

describe("toNumbersView", () => {
  test("puts each player in one table: with the healers when they healed more than they hurt", () => {
    const view = toNumbersView(
      { fights: 3, metered: 3, deathFights: 0, rows },
      true
    );

    expect(view.missing).toBeNull();
    expect(
      view.damage.map((entry) => [entry.player.name, entry.amount])
    ).toEqual([
      ["Vexa", 900],
      ["Brakk", 430]
    ]);
    expect(view.healing).toEqual([
      {
        key: "Mendra",
        player: { name: "Mendra", cls: null, characterId: null },
        amount: 660,
        rate: 6.6,
        taken: 5,
        deaths: 0
      }
    ]);
  });

  test("says which time the per-second numbers are over", () => {
    expect(
      toNumbersView({ fights: 3, metered: 3, deathFights: 0, rows }, true).notes
    ).toEqual([
      "DPS and HPS count a player's time in every fight, tries included."
    ]);
    expect(
      toNumbersView({ fights: 3, metered: 3, deathFights: 0, rows }, false)
        .notes[0]
    ).toBe("DPS and HPS count a player's time in this boss's fights.");
    expect(
      toNumbersView({ fights: 1, metered: 1, deathFights: 0, rows }, false)
        .notes[0]
    ).toBe("DPS and HPS count a player's time in this fight.");
  });

  test("says how many fights the numbers cover when some have none", () => {
    expect(
      toNumbersView({ fights: 12, metered: 11, deathFights: 0, rows }, true)
        .notes[0]
    ).toBe("Numbers cover 11 of 12 fights.");
    expect(coverText(1, 2)).toBe("Numbers cover 1 of 2 fights.");
  });

  test("shows no deaths at all when no fight counted them", () => {
    const view = toNumbersView(
      { fights: 3, metered: 3, deathFights: 0, rows },
      true
    );

    expect(view.showDeaths).toBe(false);
    expect(view.notes.join(" ")).not.toContain("eath");
  });

  test("shows deaths without a note when every fight counted them", () => {
    const view = toNumbersView(
      { fights: 3, metered: 3, deathFights: 3, rows },
      true
    );

    expect(view.showDeaths).toBe(true);
    expect(view.notes).toEqual([
      "DPS and HPS count a player's time in every fight, tries included."
    ]);
  });

  test("says how many fights the deaths cover when only some counted them", () => {
    const view = toNumbersView(
      { fights: 12, metered: 11, deathFights: 9, rows },
      true
    );

    expect(view.showDeaths).toBe(true);
    expect(view.notes).toEqual([
      "Numbers cover 11 of 12 fights.",
      "DPS and HPS count a player's time in every fight, tries included.",
      "Deaths cover 9 of 12 fights."
    ]);
    expect(deathsCoverText(1, 2)).toBe("Deaths cover 1 of 2 fights.");
  });

  test("says so in one line when the game gave no numbers at all", () => {
    expect(
      toNumbersView({ fights: 2, metered: 0, deathFights: 0, rows: [] }, true)
    ).toEqual({
      missing: "The game gave no damage or healing numbers for these fights.",
      damage: [],
      healing: [],
      showDeaths: false,
      notes: []
    });
    expect(
      toNumbersView({ fights: 1, metered: 0, deathFights: 0, rows: [] }, false)
        .missing
    ).toBe("The game gave no damage or healing numbers for this fight.");
  });
});
