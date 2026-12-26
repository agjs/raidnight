/*
 * Community invite checks: a made-up code is invalid, the invite link can be replaced with an expiry, and only an admin reads it.
 */
import { createApiClient, unwrap } from "@/lib/api/client";
import { nowMs } from "@/lib/time/now";

import type { InviteExpiry } from "@/features/lead/Lead.types";

import { assert, refused } from "../assert";
import type { TSmokeClient } from "../clients";
import type { ISmokeContext } from "../context";

const MS_PER_DAY = 86400000;

async function checkInvite(api: TSmokeClient, code: string) {
  return unwrap(api.GET("/api/join/{code}", { params: { path: { code } } }));
}

async function inviteLink(api: TSmokeClient) {
  return unwrap(api.GET("/api/admin/invite"));
}

async function replaceInvite(api: TSmokeClient, expiry: InviteExpiry) {
  return unwrap(api.POST("/api/admin/invite/replace", { body: { expiry } }));
}

export async function runCommunityInviteChecks(
  ctx: ISmokeContext
): Promise<void> {
  const { check, origin, admin, leader, member } = ctx;

  await check(
    "checkInvite: a made-up code is not valid, and the public check needs no sign-in",
    async () => {
      const anon = createApiClient(origin);
      const res = await checkInvite(anon, "not-a-real-invite-code");

      assert(
        !res.valid && res.reason === "invalid",
        "a made-up invite code was reported valid"
      );
    }
  );
  await check(
    "replaceInviteLink: the expiry is one of never, 7 days, 30 days; the old link is invalid after a replace",
    async () => {
      const before = (await inviteLink(admin)).code;
      const never = await replaceInvite(admin, "never");

      assert(never.expiresAt === null, "never should not expire");
      const thirty = await replaceInvite(admin, "30d");
      const expiresAt = thirty.expiresAt;
      const days =
        expiresAt === null
          ? Number.NaN
          : (new Date(expiresAt).getTime() - nowMs()) / MS_PER_DAY;

      assert(
        days > 29.9 && days < 30.1,
        `30 days expected, got ${days.toFixed(2)}`
      );
      const anon = createApiClient(origin);

      assert(
        !(await checkInvite(anon, before)).valid,
        "the old link still works"
      );
      assert(
        (await checkInvite(anon, thirty.code)).valid,
        "the new link does not work"
      );
    }
  );
  await check(
    "listCatalogRaids: the catalog with names and sizes, for the Start a raid tiles",
    async () => {
      const { raids } = await unwrap(leader.GET("/api/catalog"));

      assert(
        raids.length >= 1 &&
          raids.every(
            (r) => r.key.length > 0 && r.name.length > 0 && r.size > 0
          ),
        "catalog rows without key, name or size"
      );
    }
  );
  await check(
    "getInviteLink: admin sees the link; a leader and a member are refused",
    async () => {
      const link = await inviteLink(admin);

      assert(
        link.code.length > 0 && link.url.includes(link.code),
        "the link does not carry its code"
      );
      await refused(inviteLink(leader), "a leader reading the invite link");
      await refused(inviteLink(member), "a member reading the invite link");
    }
  );
}
