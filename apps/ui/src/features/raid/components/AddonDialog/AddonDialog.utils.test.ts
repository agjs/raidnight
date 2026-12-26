import { describe, expect, test } from "bun:test";

import {
  copyFailureText,
  planCopiedText
} from "@/features/raid/components/AddonDialog/AddonDialog.utils";

describe("addonDialog utils", () => {
  test("counts what was copied", () => {
    expect(planCopiedText(1, 2)).toBe(
      "Plan copied: 1 player, 2 reserved items. In game, type /rn plan and paste it."
    );
    expect(planCopiedText(20, 1)).toBe(
      "Plan copied: 20 players, 1 reserved item. In game, type /rn plan and paste it."
    );
  });

  test("uses the error message, or a fallback", () => {
    expect(copyFailureText(new Error("Denied"))).toBe("Denied");
    expect(copyFailureText("nope")).toBe("Could not copy the plan.");
  });
});
