/*
 * Reads several sections share: the calendar rows, and a raid's line-up as the checks look at it.
 */
import { unwrap } from "@/lib/api/client";

import type { TSmokeClient } from "./clients";

const ROLE_SLOTS = ["tank", "healer", "melee", "ranged", "out"] as const;

export async function calendarRows(api: TSmokeClient) {
  const rows = await unwrap(api.GET("/api/calendar"));

  return rows.map((r) => ({ ...r, yourStanding: r.standing ?? "busy" }));
}

export async function calendarRow(api: TSmokeClient, raidId: string) {
  return (await calendarRows(api)).find((r) => r.raidId === raidId);
}

/** The raid as the server sends it, with one entry per player: their slot and pin on each boss. */
export async function raidPlan(api: TSmokeClient, raidId: string) {
  const detail = await unwrap(
    api.GET("/api/raids/{id}", { params: { path: { id: raidId } } })
  );
  const members = detail.bosses.flatMap((b) =>
    ROLE_SLOTS.flatMap((role) => b.lineup[role])
  );
  const names = new Map(members.map((m) => [m.id, m.name]));
  const everyone = [...names].map(([id, name]) => ({
    id,
    name,
    isYou: detail.me?.characterId === id,
    slots: detail.bosses.map(
      (b) =>
        ROLE_SLOTS.find((role) => b.lineup[role].some((m) => m.id === id)) ??
        "out"
    ),
    pinned: detail.bosses.map((b) =>
      ROLE_SLOTS.some((role) =>
        b.lineup[role].some((m) => m.id === id && m.pinned)
      )
    )
  }));

  return {
    detail,
    fillSummary: detail.raid.fill.summary,
    yourStanding: detail.me?.standing ?? "busy",
    // benched players, out on every boss, are not part of the line-up
    players: everyone.filter((p) => p.slots.some((s) => s !== "out"))
  };
}
