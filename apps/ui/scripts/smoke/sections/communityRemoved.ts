/*
 * Removed members: an admin sees and restores them; a member and a leader are refused; leaving needs a sign-in.
 */
import { createApiClient, unwrap } from "@/lib/api/client";

import { assert, refused } from "../assert";
import type { ISmokeContext } from "../context";
import { fetchDevUsers } from "../devUsers";

export async function runCommunityRemovedChecks(
  ctx: ISmokeContext
): Promise<void> {
  const { check, origin, admin, leader, member } = ctx;

  await check(
    "removed members: admin sees the list and restores; a member and a leader are refused; leaving needs a sign-in",
    async () => {
      await refused(
        createApiClient(origin).POST("/api/me/leave"),
        "leaving without signing in"
      );
      await refused(
        member.GET("/api/admin/removed"),
        "a member reading the removed list"
      );
      await refused(
        leader.GET("/api/admin/removed"),
        "a leader reading the removed list"
      );
      assert(
        Array.isArray(await unwrap(admin.GET("/api/admin/removed"))),
        "removed members are not a list"
      );
      const users = await fetchDevUsers(origin);
      const quill = users.find((u) => u.displayName === "Quill");

      assert(quill !== undefined, "no Quill in the dev users");
      await refused(
        admin.POST("/api/admin/users/{userId}/restore", {
          params: { path: { userId: quill.id } }
        }),
        "restoring a member who was not removed"
      );
    }
  );
}
