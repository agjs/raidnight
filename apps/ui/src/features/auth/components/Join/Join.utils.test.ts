import { describe, expect, test } from "bun:test";

import { JOIN_COPY } from "@/features/auth/components/Join/Join.constants";
import {
  aboutText,
  buildJoinSteps,
  communityNameOf,
  invalidHeading,
  invitationCap,
  joinLanding,
  memberLine,
  memberRaidPath,
  refusedPath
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

describe("a raid invite", () => {
  const RAID = "3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b";
  const invite = (slug: string) => ({
    valid: true,
    community: { name: "Owls", slug }
  });

  test("says there is a raid behind it", () => {
    expect(invitationCap(null)).toBe(JOIN_COPY.youAreInvited);
    expect(invitationCap(RAID)).toBe(JOIN_COPY.youAreInvitedToRaid);
  });

  test("joining lands on the raid only when it is a raid of the community joined", () => {
    expect(joinLanding("owls", RAID, "owls")).toBe(`/c/owls/raid/${RAID}`);
    expect(joinLanding("owls", RAID, "ravens")).toBe("/c/owls/calendar");
    expect(joinLanding("owls", RAID, null)).toBe("/c/owls/calendar");
    expect(joinLanding("owls", null, null)).toBe("/c/owls/calendar");
  });

  test("a player already in the raid's community goes straight to the raid", () => {
    expect(memberRaidPath(RAID, "owls", invite("owls"))).toBe(
      `/c/owls/raid/${RAID}`
    );
    // the code was replaced since: the raid still opens for its members
    expect(memberRaidPath(RAID, "owls", { valid: false })).toBe(
      `/c/owls/raid/${RAID}`
    );
    expect(memberRaidPath(RAID, "owls", undefined)).toBe(
      `/c/owls/raid/${RAID}`
    );
  });

  test("everyone else sees the invitation", () => {
    expect(memberRaidPath(RAID, null, invite("owls"))).toBeNull();
    expect(memberRaidPath(RAID, undefined, invite("owls"))).toBeNull();
    expect(memberRaidPath(null, "owls", invite("owls"))).toBeNull();
    // a working invite for another community than the raid's
    expect(memberRaidPath(RAID, "ravens", invite("owls"))).toBeNull();
  });
});

test("a raid link that does not invite leaves for the community's own address", () => {
  expect(refusedPath("the-late-shift")).toBe("/communities/the-late-shift");
  expect(invitationCap("3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b")).toBe(
    JOIN_COPY.youAreInvitedToRaid
  );
});
