import { describe, expect, test } from "bun:test";

import {
  COPY,
  DAYS_AHEAD
} from "@/components/core/DaysAway/DaysAway.constants";

describe("DaysAway", () => {
  test("offers two raid weeks ahead under its own heading", () => {
    expect(DAYS_AHEAD).toBe(14);
    expect(COPY.title).toBe("Days away");
  });
});
