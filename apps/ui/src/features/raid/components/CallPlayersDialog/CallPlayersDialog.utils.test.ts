import { describe, expect, test } from "bun:test";

import {
  askedText,
  missingText,
  submitText,
  whoText
} from "@/features/raid/components/CallPlayersDialog/CallPlayersDialog.utils";

const CALL = { missing: "1 tank and 2 healers", players: 6, asked: 0 };

describe("asking for players, in words", () => {
  test("says what the raid misses and how many can fill it", () => {
    expect(missingText("The Barrow Deeps", CALL)).toBe(
      "The Barrow Deeps is missing 1 tank and 2 healers."
    );
    expect(whoText(CALL)).toBe(
      "6 players can fill these places and have not answered yet."
    );
    expect(submitText(CALL)).toBe("Ask 6 players");
    expect(askedText(6)).toBe("6 players are asked on Discord.");
  });

  test("one player reads as one", () => {
    const one = { ...CALL, players: 1, asked: 1 };

    expect(whoText(one)).toBe(
      "1 player can fill one of these places and has not answered yet. 1 player was asked already."
    );
    expect(submitText(one)).toBe("Ask 1 player");
    expect(askedText(1)).toBe("1 player is asked on Discord.");
  });

  test("says when nobody is left, and when every place is filled", () => {
    expect(whoText({ ...CALL, players: 0, asked: 6 })).toBe(
      "Nobody is left to ask for these roles. 6 players were asked already."
    );
    const filled = { missing: null, players: 0, asked: 0 };

    expect(missingText("The Barrow Deeps", filled)).toContain("filled");
    expect(whoText(filled)).toBeNull();
    expect(submitText(undefined)).toBe("Ask for players");
  });
});
