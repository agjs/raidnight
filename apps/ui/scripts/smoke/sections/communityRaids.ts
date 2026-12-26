/*
 * Cancel and restore: a cancelled raid comes back as it was, and only a leader may do it.
 */
import { unwrap } from "@/lib/api/client";

import { assert, refused } from "../assert";
import type { ISmokeContext } from "../context";
import { calendarRow } from "../raids";

export async function runCommunityRaidChecks(
  ctx: ISmokeContext
): Promise<void> {
  const { check, member, leader, hyjalId } = ctx;

  await check(
    "cancel then restore: the raid goes back to what it was; a member cannot restore; restoring a live raid is refused",
    async () => {
      const params = { path: { id: hyjalId } };
      const before = (await calendarRow(member, hyjalId))?.status;

      await refused(
        member.POST("/api/lead/raids/{id}/restore", { params }),
        "a member restoring a raid"
      );
      await refused(
        leader.POST("/api/lead/raids/{id}/restore", { params }),
        "restoring a raid that is not cancelled"
      );
      await leader.POST("/api/lead/raids/{id}/cancel", { params });
      await refused(
        member.GET("/api/lead/cancelled"),
        "a member reading the cancelled raids"
      );
      const listed = await unwrap(leader.GET("/api/lead/cancelled"));

      assert(Array.isArray(listed), "cancelled raids are not a list");
      const back = await unwrap(
        leader.POST("/api/lead/raids/{id}/restore", { params })
      );

      // an earlier check confirmed this raid, so it comes back as it was before the cancel
      assert(
        back.status === before,
        `restored to ${back.status}, expected ${String(before)}`
      );
      const row = await calendarRow(member, hyjalId);

      assert(
        row?.status === before,
        "the calendar does not show the raid as it was before the cancel"
      );
    }
  );
}
