import { expect, test } from "bun:test";

import {
  discordLabel,
  reviewAnswerToast,
  startedLine
} from "@/features/communities/components/CommunityReview/CommunityReview.utils";

test("the answer toast says whether the community is public", () => {
  expect(reviewAnswerToast("Late Shift", true)).toBe("Late Shift is public.");
  expect(reviewAnswerToast("Late Shift", false)).toBe(
    "Late Shift stays private."
  );
});

test("the started line counts members in the right form", () => {
  expect(startedLine("Ann", 1)).toBe("Started by Ann · 1 member");
  expect(startedLine("Ann", 4)).toBe("Started by Ann · 4 members");
});

test("the discord link shows its address without the scheme", () => {
  expect(discordLabel("https://discord.gg/abc")).toBe("discord.gg/abc");
});
