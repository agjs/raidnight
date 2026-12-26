/*
 * Raid checks for the member: the plan, the loot survey, reserves, the member's own attendance, and boss requests.
 */
import { unwrap } from "@/lib/api/client";

import { toRaidLoot } from "@/features/raid/Raid.loot.utils";

import { assert } from "../assert";
import type { TSmokeClient } from "../clients";
import type { ISmokeContext } from "../context";
import { calendarRow, raidPlan } from "../raids";

async function raidLoot(api: TSmokeClient, raidId: string) {
  return toRaidLoot(
    raidId,
    await unwrap(
      api.GET("/api/raids/{id}/loot", { params: { path: { id: raidId } } })
    )
  );
}

async function reserves(api: TSmokeClient, raidId: string) {
  return unwrap(
    api.GET("/api/raids/{id}/reserves", { params: { path: { id: raidId } } })
  );
}

/** Reserves the item, or takes the reserve back when the player already has it. */
async function toggleReserve(
  api: TSmokeClient,
  raidId: string,
  itemId: number
) {
  const current = await reserves(api, raidId);

  if (current.picks.includes(itemId)) {
    await api.DELETE("/api/raids/{id}/reserves/{itemId}", {
      params: { path: { id: raidId, itemId } }
    });
  } else {
    await api.POST("/api/raids/{id}/reserves", {
      params: { path: { id: raidId } },
      body: { itemId }
    });
  }

  return reserves(api, raidId);
}

export async function runRaidChecks(ctx: ISmokeContext): Promise<void> {
  const { check, member, hyjalId, barrowId } = ctx;

  await check(
    "getRaidPlan: bosses with needs, parties and changes; players and bench",
    async () => {
      const plan = await raidPlan(member, hyjalId);
      const { bosses, raid } = plan.detail;

      assert(bosses.length > 0 && raid.id === hyjalId, "no bosses");

      for (const b of bosses) {
        assert(
          Array.isArray(b.groups) && Array.isArray(b.changes),
          "boss without parties or changes"
        );

        for (const p of plan.players) {
          assert(p.slots.length === bosses.length, `slots for ${p.name}`);
        }
      }

      assert(plan.players.length > 0, "no players in the line-up");
      assert(
        ["in", "out", "free", "busy"].includes(plan.yourStanding),
        "bad standing"
      );
    }
  );
  await check(
    "getRaidLoot: survey fields on every item, best-in-slot counts",
    async () => {
      const loot = await raidLoot(member, hyjalId);

      assert(loot.bosses.length > 0, "no loot bosses");

      for (const b of loot.bosses) {
        for (const it of b.items) {
          assert(
            typeof it.canEquip === "boolean" &&
              typeof it.score === "number" &&
              typeof it.suggested === "boolean",
            `survey on ${it.name}`
          );
        }
      }

      assert(
        typeof loot.bestInSlot.total === "number" &&
          typeof loot.bestInSlot.inRaid === "number",
        "no best-in-slot counts"
      );
    }
  );
  await check("reserve and undo an item on Hyjal Summit", async () => {
    const before = await reserves(member, hyjalId);

    assert(typeof before.limit === "number", "no limit");

    if (before.locked) {
      return;
    }

    const loot = await raidLoot(member, hyjalId);
    const item = loot.bosses
      .flatMap((b) => b.items)
      .find((i) => i.canEquip && !before.picks.includes(i.id));

    assert(item !== undefined, "no equippable item to reserve");
    const on = await toggleReserve(member, hyjalId, item.id);

    assert(on.picks.includes(item.id), "reserve did not stick");
    const off = await toggleReserve(member, hyjalId, item.id);

    assert(!off.picks.includes(item.id), "undo did not stick");
  });
  await check(
    "setAttendance: Quill says in, then the calendar shows it",
    async () => {
      await member.POST("/api/raids/{id}/standing", {
        params: { path: { id: hyjalId } },
        body: { answer: "in" }
      });
      const row = await calendarRow(member, hyjalId);

      assert(
        row?.yourStanding === "in",
        `standing is ${String(row?.yourStanding)}`
      );
    }
  );
  await check("listBossRequests returns the raid's requests", async () => {
    const requests = await unwrap(
      member.GET("/api/raids/{id}/requests", {
        params: { path: { id: barrowId } }
      })
    );

    assert(Array.isArray(requests), "not a list");
  });
}
