/*
 * Helpers for the line-up checks: finding Quill's own row in a plan, and comparing sets of character ids.
 */
import { unwrap } from "@/lib/api/client";

import type { LineUpAction } from "@/features/raid/Raid.types";

import { must } from "../assert";
import type { TSmokeClient } from "../clients";
import { raidPlan } from "../raids";

export function findYou<T extends { isYou: boolean }>(players: T[]): T {
  return must(
    players.find((p) => p.isYou),
    "no player marked as you in the line-up"
  );
}

export async function quillId(
  api: TSmokeClient,
  raidId: string
): Promise<string> {
  return findYou((await raidPlan(api, raidId)).players).id;
}

export async function lineUpChange(
  api: TSmokeClient,
  raidId: string,
  characterId: string,
  action: LineUpAction
) {
  return unwrap(
    api.POST("/api/lead/raids/{id}/lineup/change", {
      params: { path: { id: raidId } },
      body: { bossPosition: 1, characterId, action, later: false }
    })
  );
}

export async function lineUpOptions(
  api: TSmokeClient,
  raidId: string,
  characterId: string
) {
  const { options } = await unwrap(
    api.POST("/api/lead/raids/{id}/lineup/options", {
      params: { path: { id: raidId } },
      body: { bossPosition: 1, characterId, later: false }
    })
  );

  return options;
}

export async function lineUpUndo(
  api: TSmokeClient,
  raidId: string,
  entries: Awaited<ReturnType<typeof lineUpChange>>["undo"]
): Promise<void> {
  await api.POST("/api/lead/raids/{id}/lineup/undo", {
    params: { path: { id: raidId } },
    body: { entries }
  });
}

function compareIds(a: string, b: string): number {
  return a < b ? -1 : 1;
}

// Sorted ids joined with commas: two sets of ids compare equal when their joins do.
export function sortedJoin(ids: string[]): string {
  return ids.toSorted(compareIds).join();
}
