import { and, eq, gte, lt } from "drizzle-orm";
import {
  refreshCharacterGear,
  refreshCharacterLooks,
  refreshCharacterProfessions,
  refreshCharacterQuests,
  storeGearScore,
} from "../api/battlenet";
import { findReportForRaid, syncRaidLog } from "../api/wcl";
import { describeError } from "../clients/http/integration-errors";
import { db } from "../clients/postgres/connection";
import * as schema from "../clients/postgres/schema";
import { wclConfig } from "../config/integrations";
import { logger } from "../config/logger";
import { uuidOf } from "../lib/ids/ids";
import { nowMs } from "../lib/time/now";
import { blizzardApiFor, wclApiFor } from "./integration-sweeps.clients";
import {
  bookOnce,
  BLIZZARD_SWEEP_MS,
  WCL_SWEEP_MS,
} from "./integration-sweeps.jobs";
import { type IIntegrationDeps } from "./integration-sweeps.types";
import { enqueue } from "./runner";

export { ensureIntegrationSweeps } from "./integration-sweeps.jobs";

/*
 * Job handlers for the outside sources. Each one does nothing when its keys are absent, and records
 * failures on its own row instead of throwing. The runner picks these up through ./runner.
 */

const LOG_WINDOW_MS = 14 * 24 * 3600_000;

// raids that started in the last two weeks are checked
const LOG_RESYNC_MS = 6 * 3600_000;

// Blizzard: refresh every character's equipment, then book tomorrow's sweep.
export async function runBlizzardSweep(
  deps: IIntegrationDeps = {}
): Promise<number> {
  const now = deps.now ?? nowMs;

  if (!blizzardApiFor(deps)) {
    return 0;
  }

  const rows = await db()
    .select({ id: schema.characters.id })
    .from(schema.characters);

  for (const row of rows) {
    await enqueue("blizzard-refresh-character", { characterId: row.id });
  }

  await bookOnce("blizzard-sweep", new Date(now() + BLIZZARD_SWEEP_MS));

  return rows.length;
}

export async function runBlizzardRefresh(
  characterId: string,
  deps: IIntegrationDeps = {}
) {
  const api = blizzardApiFor(deps);

  if (!api) {
    return { status: "off" as const };
  }

  const at = new Date((deps.now ?? nowMs)());
  const gear = await refreshCharacterGear(api, characterId, at);

  // a daily read that fails says why: most often an account that does not share its game data
  if (gear.status === "error") {
    logger.warn("A character's daily gear read failed", {
      event: "gear.daily_read_failed",
      characterId,
      kind: gear.kind,
    });
  }

  if (gear.status !== "missing") {
    await storeGearScore(characterId);
    await refreshCharacterProfessions(api, characterId, at);
    await refreshCharacterLooks(api, characterId);
    await refreshCharacterQuests(api, characterId, at);
  }

  return gear;
}

/*
 * Warcraft Logs: for each raid that started recently, find its report (unless a leader pasted one) and sync
 * the results and attendance. Books the next sweep in six hours.
 */
export async function runWclSweep(
  deps: IIntegrationDeps = {}
): Promise<number> {
  const now = deps.now ?? nowMs;
  const api = wclApiFor(deps);

  if (!api) {
    return 0;
  }

  const raids = await db()
    .select({
      id: schema.scheduledRaids.id,
      code: schema.scheduledRaids.logReportCode,
      syncedAt: schema.scheduledRaids.logSyncedAt,
    })
    .from(schema.scheduledRaids)
    .where(
      and(
        gte(schema.scheduledRaids.startsAt, new Date(now() - LOG_WINDOW_MS)),
        lt(schema.scheduledRaids.startsAt, new Date(now()))
      )
    );

  for (const raid of raids) {
    try {
      await syncRaidIfDue(raid, api, now);
    } catch (error) {
      await db()
        .update(schema.scheduledRaids)
        .set({ logError: describeError(error) })
        .where(eq(schema.scheduledRaids.id, raid.id));
    }
  }

  await bookOnce("wcl-sweep", new Date(now() + WCL_SWEEP_MS));

  return raids.length;
}

// One raid of the sweep: its report code (found when none is known), then the sync unless it was synced lately.
async function syncRaidIfDue(
  raid: { id: string; code: string | null; syncedAt: Date | null },
  api: NonNullable<ReturnType<typeof wclApiFor>>,
  now: () => number
): Promise<void> {
  const code = raid.code ?? (await findReportCode(api, raid.id));

  if (code === null || code === "") {
    return;
  }

  if (raid.syncedAt && now() - raid.syncedAt.getTime() < LOG_RESYNC_MS) {
    return;
  }

  await syncRaidLog(api, raid.id, code, new Date(now()));
}

// The report code a raid's log is in, found on Warcraft Logs by its server; null when the server is not configured.
async function findReportCode(
  api: NonNullable<ReturnType<typeof wclApiFor>>,
  raidId: string
): Promise<string | null> {
  const cfg = wclConfig();
  const serverSlug = cfg?.serverSlug ?? null;

  return cfg === null || serverSlug === null || serverSlug === ""
    ? null
    : findReportForRaid(api, raidId, serverSlug, cfg.serverRegion ?? "eu");
}

// A leader pasted a report code: read it now.
export async function runWclRaidSync(
  raidId: string,
  deps: IIntegrationDeps = {}
) {
  const api = wclApiFor(deps);

  if (!api) {
    return { status: "off" as const };
  }

  const [raid] = await db()
    .select({ code: schema.scheduledRaids.logReportCode })
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  const code = raid?.code ?? null;

  if (code === null || code === "") {
    return { status: "no-code" as const };
  }

  try {
    return {
      status: "synced" as const,
      ...(await syncRaidLog(
        api,
        raidId,
        code,
        new Date((deps.now ?? nowMs)())
      )),
    };
  } catch (error) {
    await db()
      .update(schema.scheduledRaids)
      .set({ logError: describeError(error) })
      .where(eq(schema.scheduledRaids.id, raidId));

    return { status: "error" as const, message: describeError(error) };
  }
}

// Job map, merged into the runner's lookup. Payloads are checked by hand: nothing here trusts their shape.
export const integrationHandlers: Record<
  string,
  (payload: Record<string, unknown>) => Promise<void>
> = {
  "blizzard-sweep": async () => {
    await runBlizzardSweep();
  },
  "blizzard-refresh-character": async ({ characterId }) => {
    await runBlizzardRefresh(uuidOf(characterId));
  },
  "wcl-sweep": async () => {
    await runWclSweep();
  },
  "wcl-sync-raid": async ({ raidId }) => {
    await runWclRaidSync(uuidOf(raidId));
  },
};
