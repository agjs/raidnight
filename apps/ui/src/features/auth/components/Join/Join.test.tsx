import { describe, expect, test } from "bun:test";

import { JOIN_COPY } from "@/features/auth/components/Join/Join.constants";
import {
  aboutText,
  buildJoinSteps,
  communityNameOf,
  invalidHeading,
  memberLine
} from "@/features/auth/components/Join/Join.utils";

describe("memberLine", () => {
  test("counts players only from two up", () => {
    expect(memberLine(5)).toBe(
      "5 players raid here, around when each is free."
    );
    expect(memberLine(1)).toBe(JOIN_COPY.noMembersLine);
    expect(memberLine(0)).toBe(JOIN_COPY.noMembersLine);
  });
});

describe("aboutText", () => {
  test("is null when the community has written nothing", () => {
    expect(aboutText(undefined)).toBeNull();
    expect(aboutText("")).toBeNull();
    expect(aboutText("Thursdays")).toBe("Thursdays");
  });
});

test("an expired link says so; any other broken link says it no longer works", () => {
  expect(invalidHeading(true)).toBe(JOIN_COPY.expired);
  expect(invalidHeading(false)).toBe(JOIN_COPY.noLongerWorks);
});

test("community name falls back when the invite has none", () => {
  expect(communityNameOf(undefined)).toBe(JOIN_COPY.fallbackName);
  expect(communityNameOf("Late Shift")).toBe("Late Shift");
});

describe("buildJoinSteps", () => {
  test("a new visitor sees all four steps", () => {
    expect(buildJoinSteps(false, false).map((s) => s.title)).toEqual([
      JOIN_COPY.signInTitle,
      JOIN_COPY.makeCharacterTitle,
      JOIN_COPY.sayWhenTitle,
      JOIN_COPY.botTitle
    ]);
  });

  test("a known player keeps their character and skips the availability step", () => {
    expect(buildJoinSteps(true, true).map((s) => s.title)).toEqual([
      JOIN_COPY.characterKeptTitle,
      JOIN_COPY.botTitle
    ]);
  });
});
