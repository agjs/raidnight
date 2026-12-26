import { afterAll, describe, expect, spyOn, test } from "bun:test";
import { linkLogReport } from "../../../src/api/wcl/wcl-report.service";
import { AUDIT_ACTIONS, auditLogService } from "../../../src/lib/audit-log";
import { and, db, eq, schema } from "../../helpers/db";
import { sampleCommunity } from "../../helpers/sample";
import { must } from "../../helpers/must";

const TEST_REPORT = "audit-test-report";

const sampleRaid = async () => {
  const community = must(await sampleCommunity(), "the sample community");
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.communityId, community.id))
    .limit(1);

  return must(raid, "a sample raid");
};

const auditRowsFor = (resource: string, action: string) =>
  db()
    .select()
    .from(schema.auditLog)
    .where(
      and(
        eq(schema.auditLog.resource, resource),
        eq(schema.auditLog.action, action)
      )
    );

// The audit write is fire-and-forget, so the row can land a moment after the call returns.
const waitForRows = async (resource: string, action: string) => {
  for (let attempt = 0; attempt < 40; attempt++) {
    const rows = await auditRowsFor(resource, action);

    if (rows.length > 0) {
      return rows;
    }

    await Bun.sleep(25);
  }

  return auditRowsFor(resource, action);
};

describe("audit log", () => {
  const restore: { raidId: string; code: string | null }[] = [];

  afterAll(async () => {
    for (const { raidId, code } of restore) {
      await db()
        .update(schema.scheduledRaids)
        .set({ logReportCode: code })
        .where(eq(schema.scheduledRaids.id, raidId));
    }
  });

  test("a mutating service call writes one audit row", async () => {
    const raid = await sampleRaid();

    restore.push({ raidId: raid.id, code: raid.logReportCode });

    await linkLogReport(raid.id, TEST_REPORT);

    const rows = await waitForRows(
      `raid:${raid.id}`,
      AUDIT_ACTIONS.RAID_LOG_LINKED
    );

    expect(rows.length).toBe(1);
    expect(rows[0]?.metadata).toEqual({ report: TEST_REPORT });
  });

  test("a failing audit write does not fail the call", async () => {
    const raid = await sampleRaid();

    restore.push({ raidId: raid.id, code: raid.logReportCode });
    const failing = spyOn(auditLogService, "record").mockResolvedValue({
      success: false,
    });

    try {
      await expect(
        linkLogReport(raid.id, `${TEST_REPORT}-2`)
      ).resolves.toBeUndefined();
    } finally {
      failing.mockRestore();
    }

    const [row] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, raid.id));

    expect(row?.logReportCode).toBe(`${TEST_REPORT}-2`);
  });

  test("record reports a failed insert as a result, never a throw", async () => {
    const result = await auditLogService.record({
      userId: "not-a-uuid",
      action: AUDIT_ACTIONS.COMMUNITY_CLOSED,
    });

    expect(result).toEqual({ success: false });
  });
});
