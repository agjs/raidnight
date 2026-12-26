/*
 * Community staff checks: the staff list, role and removal rules, the cancel preview, and who may start or cancel a raid.
 */
import { unwrap } from "@/lib/api/client";

import { assert, must, refused } from "../assert";
import type { ISmokeContext } from "../context";
import { fetchDevUsers } from "../devUsers";

export async function runCommunityStaffChecks(
  ctx: ISmokeContext
): Promise<void> {
  const { check, origin, admin, leader, member, hyjalId } = ctx;

  await check(
    "listStaff: leaders and above see every user with a role; a member is refused",
    async () => {
      const staff = await unwrap(leader.GET("/api/lead/members"));

      assert(
        staff.length > 0 &&
          staff.every((p) => typeof p.userId === "string" && p.name.length > 0),
        "staff rows without id or name"
      );
      await refused(
        member.GET("/api/lead/members"),
        "a member reading the staff list"
      );
    }
  );
  await check(
    "setUserRole and removeUser: leaders are refused; admin cannot remove themselves",
    async () => {
      const staff = await unwrap(leader.GET("/api/lead/members"));
      const someone = must(
        staff.find((p) => p.role === "member") ?? staff[0],
        "no staff rows to test with"
      );

      await refused(
        leader.POST("/api/admin/users/{userId}/role", {
          params: { path: { userId: someone.userId } },
          body: { role: "helper" }
        }),
        "a leader changing a role"
      );
      await refused(
        leader.POST("/api/admin/users/{userId}/remove", {
          params: { path: { userId: someone.userId } }
        }),
        "a leader removing a player"
      );
      const users = await fetchDevUsers(origin);
      const brakk = users.find((u) => u.displayName === "Brakk");

      assert(brakk !== undefined, "no Brakk in the dev users");
      await refused(
        admin.POST("/api/admin/users/{userId}/remove", {
          params: { path: { userId: brakk.id } }
        }),
        "an admin removing themselves"
      );
    }
  );
  await check(
    "getCancelPreview: the leader of a raid sees how many would be told; a member is refused",
    async () => {
      const params = { path: { id: hyjalId } };
      const preview = await unwrap(
        leader.GET("/api/lead/raids/{id}/cancel-preview", { params })
      );

      assert(
        typeof preview.told === "number" && preview.told >= 0,
        "no count of players told"
      );
      await refused(
        member.GET("/api/lead/raids/{id}/cancel-preview", { params }),
        "a member previewing a cancellation"
      );
    }
  );
  await check("startRaid and cancelRaid: a member is refused", async () => {
    await refused(
      member.POST("/api/lead/raids", {
        body: { raidKey: "barrow-deeps", lengthHours: 3, startsAt: null }
      }),
      "a member starting a raid"
    );
    await refused(
      member.POST("/api/lead/raids/{id}/cancel", {
        params: { path: { id: hyjalId } }
      }),
      "a member cancelling a raid"
    );
  });
}
