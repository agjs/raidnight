import { expect, test } from "bun:test";

import { raidLinkOf } from "@/components/core/CopyInvite/CopyInvite.utils";

const RAID = "3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b";

test("a raid's link is its own address in its community", () => {
  expect(raidLinkOf("https://raid.example", "the-late-shift", RAID)).toBe(
    `https://raid.example/c/the-late-shift/raid/${RAID}`
  );
});
