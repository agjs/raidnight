import { describe, expect, test } from "bun:test";

import {
  closeEntryNotice,
  isEntryNoticeClosed
} from "@/lib/raid/raid.entry.memory";

describe("the entry notice a player closed", () => {
  test("is not closed where the browser keeps nothing", () => {
    closeEntryNotice("r-1", "unknown");
    expect(isEntryNoticeClosed("r-1", "unknown")).toBe(false);
  });
});
