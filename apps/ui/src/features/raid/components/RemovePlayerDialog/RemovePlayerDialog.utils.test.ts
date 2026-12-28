import { describe, expect, test } from "bun:test";

import { removedToast } from "@/features/raid/components/RemovePlayerDialog/RemovePlayerDialog.utils";

describe("removedToast", () => {
  test("says the player was told, or that their place is offered on", () => {
    expect(removedToast("Quill", 0)).toBe("Quill is out and has been told.");
    expect(removedToast("Quill", 2)).toBe(
      "Quill is out. Their place is offered on."
    );
  });
});
