import { and, eq, gt } from "drizzle-orm";
import { db } from "../clients/postgres/connection";
import * as schema from "../clients/postgres/schema";
import { blizzardConfig, wclConfig } from "../config/integrations";
import { nowMs } from "../lib/time/now";
import { enqueue } from "./runner";

// once a day: loot suggestions compare with worn gear, so a week-old reading is too old
export const BLIZZARD_SWEEP_MS = 24 * 3600_000;

export const WCL_SWEEP_MS = 6 * 3600_000;

// Books a job of this kind unless one is already queued (same pattern as the Monday check).
export async function bookOnce(kind: string, runAt: Date): Promise<void> {
  const [queued] = await db()
    .select({ id: schema.jobs.id })
    .from(schema.jobs)
    .where(and(eq(schema.jobs.kind, kind), eq(schema.jobs.status, "queued")));

  if (!queued) {
    await enqueue(kind, {}, runAt);
  }
}

// Called at start-up. Books the sweeps only when their keys exist, so a server without keys queues nothing.
export async function ensureIntegrationSweeps(
  now: number = nowMs()
): Promise<void> {
  if (blizzardConfig()) {
    // a sweep booked further off than the interval (from when it ran weekly) is pulled forward to now
    await db()
      .update(schema.jobs)
      .set({ runAt: new Date(now) })
      .where(
        and(
          eq(schema.jobs.kind, "blizzard-sweep"),
          eq(schema.jobs.status, "queued"),
          gt(schema.jobs.runAt, new Date(now + BLIZZARD_SWEEP_MS))
        )
      );
    await bookOnce("blizzard-sweep", new Date(now));
  }

  if (wclConfig()) {
    await bookOnce("wcl-sweep", new Date(now));
  }
}
