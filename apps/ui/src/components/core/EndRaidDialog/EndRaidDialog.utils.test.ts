import { describe, expect, test } from "bun:test";

import { endedText } from "@/components/core/EndRaidDialog/EndRaidDialog.utils";

describe("endedText", () => {
  test("pluralises players", () => {
    expect(endedText(1)).toBe("Raid ended. 1 player asked if they came.");
    expect(endedText(2)).toBe("Raid ended. 2 players asked if they came.");
  });
});
