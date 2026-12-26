/*
 * The leader's reads that several checks share, under the names the screens use.
 */
import { unwrap } from "@/lib/api/client";
import { factorsFromServer, weightsFromServer } from "@/lib/raid/Factor.utils";
import { minimumsFromServer } from "@/lib/raid/Raid.server.utils";

import { toStartTimes } from "@/features/lead/Lead.startTimes.utils";
import { raidInfoFromCatalog } from "@/features/lead/Lead.utils";

import type { TSmokeClient } from "./clients";

export async function startTimes(api: TSmokeClient, raidId: string) {
  const params = { path: { id: raidId } };
  const [catalog, detail, times, calendar, unanswered] = await Promise.all([
    unwrap(api.GET("/api/catalog")),
    unwrap(api.GET("/api/raids/{id}", { params })),
    unwrap(api.GET("/api/lead/raids/{id}/times", { params })),
    unwrap(api.GET("/api/calendar")),
    unwrap(api.GET("/api/lead/raids/{id}/unanswered", { params }))
  ]);

  return toStartTimes(
    raidInfoFromCatalog(detail.raid, catalog.raids),
    detail.raid,
    times,
    calendar,
    unanswered
  );
}

export async function priorities(api: TSmokeClient, raidId: string) {
  const [p, presets] = await Promise.all([
    unwrap(
      api.GET("/api/lead/raids/{id}/priorities", {
        params: { path: { id: raidId } }
      })
    ),
    unwrap(api.GET("/api/lead/presets"))
  ]);

  return {
    factors: factorsFromServer(p.factors),
    presetIds: presets.map((x) => x.slug),
    defaultPresetId: p.defaultSlug,
    presetId: p.presetSlug,
    weights: weightsFromServer(p.weights),
    minimums: minimumsFromServer(p.minimums)
  };
}
