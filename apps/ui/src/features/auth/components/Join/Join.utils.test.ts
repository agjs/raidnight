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
  test("counts players only when there is more than one", () => {
    expect(memberLine(12)).toBe(
      "12 players raid here, around when each is free."
    );
    expect(memberLine(1)).toBe(JOIN_COPY.noMembersLine);
    expect(memberLine(0)).toBe(JOIN_COPY.noMembersLine);
  });
});

describe("aboutText", () => {
  test("keeps written text and drops empty values", () => {
    expect(aboutText("We raid.")).toBe("We raid.");
    expect(aboutText("")).toBeNull();
    expect(aboutText(null)).toBeNull();
    expect(aboutText(undefined)).toBeNull();
  });
});

describe("invalidHeading", () => {
  test("tells an expired link from a broken one", () => {
    expect(invalidHeading(true)).toBe(JOIN_COPY.expired);
    expect(invalidHeading(false)).toBe(JOIN_COPY.noLongerWorks);
  });
});

describe("buildJoinSteps", () => {
  const titles = (signedIn: boolean, known: boolean): string[] =>
    buildJoinSteps(signedIn, known).map((step) => step.title);

  test("asks a visitor to sign in, make a character and say when", () => {
    expect(titles(false, false)).toEqual([
      JOIN_COPY.signInTitle,
      JOIN_COPY.makeCharacterTitle,
      JOIN_COPY.sayWhenTitle,
      JOIN_COPY.botTitle
    ]);
  });

  test("keeps a known player's character and skips the rest", () => {
    expect(titles(true, true)).toEqual([
      JOIN_COPY.characterKeptTitle,
      JOIN_COPY.botTitle
    ]);
  });
});

describe("communityNameOf", () => {
  test("falls back when the name is not known", () => {
    expect(communityNameOf("Nightfall")).toBe("Nightfall");
    expect(communityNameOf(undefined)).toBe(JOIN_COPY.fallbackName);
  });
});
