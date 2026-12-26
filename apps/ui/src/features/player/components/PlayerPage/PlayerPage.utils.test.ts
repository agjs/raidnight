import { describe, expect, test } from "bun:test";

import {
  missingLine,
  profileAddress
} from "@/features/player/components/PlayerPage/PlayerPage.utils";

describe("playerPage utils", () => {
  test("names the community, or a generic one", () => {
    expect(missingLine("Wolves")).toBe("They may have left Wolves.");
    expect(missingLine(undefined)).toBe("They may have left the community.");
  });

  test("builds a lower-case, encoded address", () => {
    expect(profileAddress("Jaina Proud/Moore")).toBe(
      "/player/jaina%20proud%2Fmoore"
    );
  });
});
