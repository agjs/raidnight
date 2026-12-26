import { describe, expect, test } from "bun:test";

import { PLAYER_PAGE_COPY } from "@/features/player/components/PlayerPage/PlayerPage.constants";
import {
  missingLine,
  profileAddress
} from "@/features/player/components/PlayerPage/PlayerPage.utils";

describe("missingLine", () => {
  test("names the community the player may have left", () => {
    expect(missingLine("The Late Shift")).toBe(
      "They may have left The Late Shift."
    );
  });

  test("falls back to a generic name when there is no community", () => {
    expect(missingLine(undefined)).toBe(
      `They may have left ${PLAYER_PAGE_COPY.fallbackCommunity}.`
    );
  });
});

test("a profile address is lower-cased and encoded", () => {
  expect(profileAddress("Ann Lee")).toBe("/player/ann%20lee");
});
