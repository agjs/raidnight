import { expect, test } from "bun:test";

import { inviteUrlFor } from "@/components/core/CopyInvite/CopyInvite.utils";

const INVITE = "https://raid.example/join/abc123";
const RAID = "3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b";

test("the community's invite is copied as it is", () => {
  expect(inviteUrlFor(INVITE, undefined)).toBe(INVITE);
});

test("on a raid's page the raid is attached to the invite", () => {
  expect(inviteUrlFor(INVITE, RAID)).toBe(`${INVITE}?raid=${RAID}`);
});

test("no link yet means nothing to copy", () => {
  expect(inviteUrlFor(undefined, RAID)).toBeUndefined();
});
