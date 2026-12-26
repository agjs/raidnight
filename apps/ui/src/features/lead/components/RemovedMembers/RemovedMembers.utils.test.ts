import { describe, expect, test } from "bun:test";

import {
  removedOnLabel,
  restoredMessage
} from "@/features/lead/components/RemovedMembers/RemovedMembers.utils";

describe("removedMembers utils", () => {
  test("labels the removal day", () => {
    expect(removedOnLabel("2026-03-05T12:00:00Z")).toBe("Removed 5 Mar 2026");
  });

  test("words the restored message", () => {
    expect(restoredMessage("Thrall")).toBe("Thrall is back in the community.");
  });
});
