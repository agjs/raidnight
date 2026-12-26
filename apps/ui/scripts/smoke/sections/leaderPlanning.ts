/*
 * Leader planning checks for Hyjal Summit: start times, priorities and presets, and the roster candidates' factors.
 */
import { unwrap } from "@/lib/api/client";

import {
  toPresetBody,
  toPrioritiesBody,
  toRosterCandidates
} from "@/features/lead/Lead.priorities.utils";

import { assert } from "../assert";
import type { ISmokeContext } from "../context";
import { priorities, startTimes } from "../leaderReads";

export async function runLeaderPlanningChecks(
  ctx: ISmokeContext
): Promise<void> {
  const { check, leader, hyjalId } = ctx;

  await check(
    "getStartTimes: ranked candidates, the week, the rules",
    async () => {
      const st = await startTimes(leader, hyjalId);

      assert(
        st.candidates.length > 0 && st.rankRules.length === 4,
        "no candidates or rules"
      );

      for (const c of st.candidates) {
        assert(
          typeof c.tanks.have === "number" && typeof c.core === "number",
          "fill counts"
        );
      }

      assert(st.weekBest.length > 0, "no week");
    }
  );
  await check(
    "getPriorities and presets: save, default, delete, restore",
    async () => {
      const p = await priorities(leader, hyjalId);

      // prepared and crafted have no data yet, so they are not offered (see NO_DATA_YET on the server)
      assert(
        p.factors.length === 5 &&
          !p.factors.some((f) => f.key === "prepared" || f.key === "crafted"),
        "prepared or crafted offered"
      );
      assert(p.presetIds.length >= 3, "presets missing");
      assert(typeof p.minimums.longestWaitSpots === "number", "no minimums");
      const originalDefault = p.defaultPresetId;
      const saved = await unwrap(
        leader.POST("/api/lead/presets", {
          body: toPresetBody("Smoke test", p.weights, p.minimums)
        })
      );
      const setDefault = (slug: string) =>
        leader.POST("/api/lead/presets/{slug}/default", {
          params: { path: { slug } }
        });

      await setDefault(saved.slug);
      assert(
        (await priorities(leader, hyjalId)).defaultPresetId === saved.slug,
        "default not set"
      );
      await setDefault(originalDefault);
      assert(
        (await priorities(leader, hyjalId)).defaultPresetId === originalDefault,
        "default not restored"
      );
      await leader.DELETE("/api/lead/presets/{slug}", {
        params: { path: { slug: saved.slug } }
      });
      assert(
        !(await priorities(leader, hyjalId)).presetIds.includes(saved.slug),
        "preset not deleted"
      );
    }
  );
  await check(
    "setRaidPriorities: Hyjal keeps its priorities (written back unchanged)",
    async () => {
      const p = await priorities(leader, hyjalId);

      await leader.POST("/api/lead/raids/{id}/priorities", {
        params: { path: { id: hyjalId } },
        body: toPrioritiesBody(p.presetId, p.weights, p.minimums)
      });
      const after = await priorities(leader, hyjalId);

      assert(
        JSON.stringify(after.weights) === JSON.stringify(p.weights),
        "weights changed"
      );
    }
  );
  await check(
    "getRosterCandidates: factor values for the counted players",
    async () => {
      const rows = toRosterCandidates(
        await unwrap(
          leader.GET("/api/lead/raids/{id}/candidates", {
            params: { path: { id: hyjalId } }
          })
        )
      );

      assert(rows.length > 0, "no candidates");

      for (const r of rows) {
        assert(Object.keys(r.factors).length === 7, `factors for ${r.name}`);
      }
    }
  );
}
