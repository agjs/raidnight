import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { eq } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { enqueue } from "../../queues/runner";

export async function logReportOf(raidId: string) {
  const [row] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  return {
    code: row?.logReportCode ?? null,
    syncedAt: row?.logSyncedAt?.toISOString() ?? null,
    error: row?.logError ?? null,
  };
}

export async function linkLogReport(raidId: string, code: string) {
  await db()
    .update(schema.scheduledRaids)
    .set({ logReportCode: code, logSyncedAt: null, logError: null })
    .where(eq(schema.scheduledRaids.id, raidId));

  void auditLogService.record({
    userId: null,
    action: AUDIT_ACTIONS.RAID_LOG_LINKED,
    resource: `raid:${raidId}`,
    metadata: { report: code },
  });
  await enqueue("wcl-sync-raid", { raidId });
}
