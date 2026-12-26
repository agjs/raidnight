import { describe, expect, test } from "bun:test";

import { sinceText } from "@/components/core/ProfilePage/ProfilePage.utils";

describe("sinceText in a drawer", () => {
  test("leaves the membership section out when there is no join date", () => {
    expect(sinceText(null)).toBeNull();
  });
});
