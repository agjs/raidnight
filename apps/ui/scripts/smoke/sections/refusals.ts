/*
 * Refusals: a member and a leader are turned away from the actions above their role.
 */
import { unwrap } from "@/lib/api/client";
import { MARK_TO_SERVER } from "@/lib/attendance/Attendance.tables";
import { ROLE_TO_SERVER } from "@/lib/community/Community.roles";
import type { Weights } from "@/lib/raid/Raid.types";

import { toPresetBody } from "@/features/lead/Lead.priorities.utils";
import { lockActionOf } from "@/features/raid/Raid.loot.utils";

import { assert, refused } from "../assert";
import type { ISmokeContext } from "../context";
import { readSettings, writeSettings } from "../settings";

// Every factor at zero: a preset body of the right shape, so the refusal comes from the role, not from validation.
const NO_WEIGHTS: Weights = {
  waited: 0,
  role: 0,
  attendance: 0,
  gear: 0,
  logs: 0,
  prepared: 0,
  crafted: 0
};

export async function runRefusalChecks(ctx: ISmokeContext): Promise<void> {
  const { check, member, leader, hyjalId } = ctx;

  await check("a member is refused leader reads and writes", async () => {
    const params = { path: { id: hyjalId } };

    await refused(
      member.GET("/api/lead/raids/{id}/times", { params }),
      "getStartTimes"
    );
    await refused(
      member.GET("/api/lead/raids/{id}/priorities", { params }),
      "getPriorities"
    );
    await refused(
      member.GET("/api/lead/raids/{id}/candidates", { params }),
      "getRosterCandidates"
    );
    await refused(member.GET("/api/lead/players"), "listMembers");
    await refused(readSettings(member), "getSettings");
    await refused(
      member.GET("/api/lead/raids/{id}/attendance", { params }),
      "getAttendance"
    );
    await refused(
      member.POST("/api/lead/raids/{id}/confirm", {
        params,
        body: { startsAt: 1 }
      }),
      "confirmStartTime"
    );
    await refused(
      member.POST("/api/lead/raids/{id}/nudge", { params }),
      "nudgeUnanswered"
    );
    await refused(
      member.POST("/api/lead/raids/{id}/remind", { params }),
      "remindReserves"
    );
    await refused(
      member.POST("/api/lead/raids/{id}/reserves-lock", {
        params,
        body: { action: lockActionOf(true) }
      }),
      "setReserveLock"
    );
    await refused(
      member.PUT("/api/lead/raids/{id}/attendance", {
        params,
        body: {
          entries: [{ characterId: "1", result: MARK_TO_SERVER.attended }]
        }
      }),
      "markAttendance"
    );
    await refused(
      member.POST("/api/lead/presets", {
        body: toPresetBody("Nope", NO_WEIGHTS, {
          gearMin: null,
          noShowsAllowed: null,
          longestWaitSpots: 0
        })
      }),
      "savePreset"
    );
    await refused(
      member.POST("/api/requests/{id}/decision", {
        params: { path: { id: "1" } },
        body: { approve: true }
      }),
      "decideBossRequest"
    );
  });
  await check(
    "a leader is refused admin actions (roles, settings)",
    async () => {
      await refused(
        writeSettings(leader, await readSettings(leader)),
        "saveSettings"
      );
      const players = await unwrap(leader.GET("/api/lead/players"));
      const quill = players.find((m) => m.name === "Quill");

      assert(quill !== undefined, "no Quill in members");
      await refused(
        leader.POST("/api/admin/users/{userId}/role", {
          params: { path: { userId: quill.userId } },
          body: { role: ROLE_TO_SERVER.Member }
        }),
        "setMemberRole"
      );
    }
  );
}
