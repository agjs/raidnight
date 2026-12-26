/*
 * Leader checks on Barrow Deeps: attendance, holds, the reserve lock, reminders, the leader's own page, and confirming a start time.
 */
import { unwrap } from "@/lib/api/client";
import {
  MARK_FROM_SERVER,
  MARK_TO_SERVER
} from "@/lib/attendance/Attendance.tables";

import { lockActionOf, toRaidLoot } from "@/features/raid/Raid.loot.utils";

import { assert, must, refused } from "../assert";
import type { TSmokeClient } from "../clients";
import type { ISmokeContext } from "../context";
import { startTimes } from "../leaderReads";
import { myPage } from "../myPage";
import { calendarRow, raidPlan } from "../raids";

async function attendance(api: TSmokeClient, raidId: string) {
  return unwrap(
    api.GET("/api/lead/raids/{id}/attendance", {
      params: { path: { id: raidId } }
    })
  );
}

async function setLock(
  api: TSmokeClient,
  raidId: string,
  locked: boolean | null
) {
  const params = { path: { id: raidId } };

  await api.POST("/api/lead/raids/{id}/reserves-lock", {
    params,
    body: { action: lockActionOf(locked) }
  });

  return unwrap(api.GET("/api/raids/{id}/reserves", { params }));
}

export async function runLeaderRaidChecks(ctx: ISmokeContext): Promise<void> {
  const { check, member, leader, hyjalId, barrowId } = ctx;

  await check("getAttendance and markAttendance on Barrow Deeps", async () => {
    const rows = await attendance(leader, barrowId);
    const plan = await raidPlan(leader, barrowId);

    assert(rows.length > 0 && plan.detail.raid.id === barrowId, "no rows");
    const row = must(rows[0], "no attendance row");

    await leader.PUT("/api/lead/raids/{id}/attendance", {
      params: { path: { id: barrowId } },
      body: {
        entries: [
          { characterId: row.characterId, result: MARK_TO_SERVER.attended }
        ]
      }
    });
    const marked = (await attendance(leader, barrowId)).find(
      (r) => r.characterId === row.characterId
    );
    const result = marked?.result ?? null;

    assert(
      result !== null && MARK_FROM_SERVER[result] === "attended",
      "mark not saved"
    );
  });
  await check(
    "setHold and removeHold on Barrow Deeps: a leader holds an item for a player, the raid page lists it, and a member cannot hold",
    async () => {
      const params = { path: { id: barrowId } };
      const loot = toRaidLoot(
        barrowId,
        await unwrap(member.GET("/api/raids/{id}/loot", { params }))
      );
      const item = loot.bosses
        .flatMap((x) => x.items)
        .find((i) => loot.holds[i.id] === undefined);

      assert(item !== undefined, "no unheld item on Barrow Deeps");
      const players = await unwrap(leader.GET("/api/lead/players"));
      const someone = players.find((p) => p.name !== "Quill");

      assert(someone !== undefined, "no other player to hold it for");
      await leader.POST("/api/lead/raids/{id}/holds", {
        params,
        body: {
          itemId: item.id,
          characterId: someone.characterId,
          reason: "smoke check"
        }
      });
      const plan = await raidPlan(member, barrowId);

      assert(
        plan.detail.holds.some(
          (h) => h.itemId === item.id && h.heldFor === someone.name
        ),
        "hold not on the raid page"
      );
      await leader.DELETE("/api/lead/raids/{id}/holds/{itemId}", {
        params: { path: { id: barrowId, itemId: item.id } }
      });
      await refused(
        member.POST("/api/lead/raids/{id}/holds", {
          params,
          body: {
            itemId: item.id,
            characterId: someone.characterId,
            reason: null
          }
        }),
        "a member setting a hold"
      );
    }
  );
  await check(
    "setReserveLock: lock, then back to following the raid start",
    async () => {
      const locked = await setLock(leader, barrowId, true);

      assert(locked.locked && locked.leaderLock === true, "not locked");
      const auto = await setLock(leader, barrowId, null);

      assert(auto.leaderLock === null, "lock not released");
    }
  );
  await check("remindReserves and nudgeUnanswered queue messages", async () => {
    await leader.POST("/api/lead/raids/{id}/remind", {
      params: { path: { id: barrowId } }
    });
    const { queued } = await unwrap(
      leader.POST("/api/lead/raids/{id}/nudge", {
        params: { path: { id: hyjalId } }
      })
    );

    assert(typeof queued === "number", "no count");
  });
  await check(
    "getMyPage for a leader (no character needed for the leader view)",
    async () => {
      assert(Array.isArray((await myPage(leader)).past), "no page");
    }
  );
  await check(
    "confirmStartTime: Hyjal Summit confirms at its first start time",
    async () => {
      const st = await startTimes(leader, hyjalId);
      const candidate = must(st.candidates[0], "no start time candidate");

      await leader.POST("/api/lead/raids/{id}/confirm", {
        params: { path: { id: hyjalId } },
        body: { startsAt: Number(candidate.id) }
      });
      const row = await calendarRow(leader, hyjalId);

      assert(row?.status === "confirmed", `status ${String(row?.status)}`);
    }
  );
}
