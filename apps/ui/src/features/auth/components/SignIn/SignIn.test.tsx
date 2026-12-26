import { describe, expect, test } from "bun:test";

import {
  hasDevUsers,
  hasDiscordMethod
} from "@/features/auth/components/SignIn/SignIn.utils";

describe("hasDiscordMethod", () => {
  test("reads only a true discord flag", () => {
    expect(hasDiscordMethod({ discord: true })).toBe(true);
    expect(hasDiscordMethod({ discord: false })).toBe(false);
    expect(hasDiscordMethod({})).toBe(false);
    expect(hasDiscordMethod(null)).toBe(false);
    expect(hasDiscordMethod("discord")).toBe(false);
  });
});

describe("hasDevUsers", () => {
  test("is false while loading and when there are no sample users", () => {
    expect(hasDevUsers(undefined)).toBe(false);
    expect(hasDevUsers([])).toBe(false);
    expect(hasDevUsers([1])).toBe(true);
  });
});
