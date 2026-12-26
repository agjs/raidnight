import { describe, expect, test } from "bun:test";

import {
  hasDevUsers,
  hasDiscordMethod
} from "@/features/auth/components/SignIn/SignIn.utils";

describe("hasDiscordMethod", () => {
  test("is true only for a discord flag set to true", () => {
    expect(hasDiscordMethod({ discord: true })).toBe(true);
    expect(hasDiscordMethod({ discord: "true" })).toBe(false);
    expect(hasDiscordMethod({})).toBe(false);
    expect(hasDiscordMethod(null)).toBe(false);
    expect(hasDiscordMethod("discord")).toBe(false);
  });
});

describe("hasDevUsers", () => {
  test("needs at least one user", () => {
    expect(hasDevUsers([1])).toBe(true);
    expect(hasDevUsers([])).toBe(false);
    expect(hasDevUsers(undefined)).toBe(false);
  });
});
