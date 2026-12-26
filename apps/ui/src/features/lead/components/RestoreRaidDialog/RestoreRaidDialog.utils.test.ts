import { describe, expect, test } from "bun:test";

import {
  restoreTitleOf,
  restoredToastOf
} from "@/features/lead/components/RestoreRaidDialog/RestoreRaidDialog.utils";

describe("restoreRaidDialog utils", () => {
  test("asks about the raid by name", () => {
    expect(restoreTitleOf("Molten Core")).toBe("Restore Molten Core?");
  });

  test("counts the players told", () => {
    expect(restoredToastOf("Onyxia", 1)).toBe(
      "Onyxia is back on. 1 player told."
    );
    expect(restoredToastOf("Onyxia", 0)).toBe(
      "Onyxia is back on. 0 players told."
    );
    expect(restoredToastOf("Onyxia", 12)).toBe(
      "Onyxia is back on. 12 players told."
    );
  });
});
