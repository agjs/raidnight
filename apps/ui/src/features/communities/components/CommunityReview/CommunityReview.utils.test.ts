import { describe, expect, test } from "bun:test";

import { COMMUNITY_REVIEW_COPY } from "@/features/communities/components/CommunityReview/CommunityReview.constants";
import {
  discordLabel,
  reviewAnswerToast,
  startedLine
} from "@/features/communities/components/CommunityReview/CommunityReview.utils";

describe("reviewAnswerToast", () => {
  test("words approval and refusal", () => {
    expect(reviewAnswerToast("Dawn", true)).toBe("Dawn is public.");
    expect(reviewAnswerToast("Dawn", false)).toBe("Dawn stays private.");
  });
});

describe("startedLine", () => {
  test("uses the singular for one member", () => {
    const { startedBy, member, members } = COMMUNITY_REVIEW_COPY;

    expect(startedLine("Ann", 1)).toBe(`${startedBy} Ann · 1 ${member}`);
    expect(startedLine("Ann", 4)).toBe(`${startedBy} Ann · 4 ${members}`);
  });
});

describe("discordLabel", () => {
  test("drops the scheme and hides an empty link", () => {
    expect(discordLabel("https://discord.gg/abc")).toBe("discord.gg/abc");
    expect(discordLabel("")).toBeNull();
    expect(discordLabel(null)).toBeNull();
    expect(discordLabel(undefined)).toBeNull();
  });
});
