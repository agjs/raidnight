import { describe, expect, test } from "bun:test";

import { editHint } from "@/features/raid/components/LineUpEditBar/LineUpEditBar.utils";

describe("editHint", () => {
  test("by role a leader drags onto a row or clicks; a helper only clicks", () => {
    expect(editHint("leader", false)).toBe(
      "Drag a player to another role, or click one to move them."
    );
    expect(editHint("helper", false)).toBe("Click a player to move them.");
  });

  test("words dragging by role", () => {
    expect(editHint("leader", true)).toBe(
      "Drag a player to another group, or click one to move them."
    );
    expect(editHint("helper", true)).toBe(
      "Drag a player onto another group to move them."
    );
  });
});
