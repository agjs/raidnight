import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { findReportForRaid, syncRaidLog } from "../../../src/api/wcl";
import { IntegrationError } from "../../../src/clients/http/integration-errors";
import {
  and,
  db,
  eq,
  inArray,
  like,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { type IWclApi } from "../../../src/clients/wcl/wcl-client.types";
import { requireFirst } from "../../../src/lib/collections/require";
import { runWclRaidSync } from "../../../src/queues/integration-sweeps";
import { must } from "../../helpers/must";
import { sampleCommunity } from "../../helpers/sample";

const tag = Math.random().toString(36).slice(2, 8);

let seeded = 0;

const createdRaidIds: string[] = [];

let bossNames: string[] = [];

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  const bosses = await db()
    .select({ name: schema.bosses.name })
    .from(schema.bosses)
    .where(eq(schema.bosses.raidKey, "barrow-deeps"))
    .orderBy(schema.bosses.position);

  bossNames = bosses.map((b) => b.name);
});

afterAll(async () => {
  if (createdRaidIds.length > 0) {
    await db()
      .delete(schema.scheduledRaids)
      .where(inArray(schema.scheduledRaids.id, createdRaidIds));
  }

  await db()
    .delete(schema.users)
    .where(like(schema.users.discordId, `wcl-${tag}%`));
});

async function player(
  first: string
): Promise<{ userId: string; characterId: string }> {
  const n = ++seeded;
  const u = requireFirst(
    await db()
      .insert(schema.users)
      .values({ discordId: `wcl-${tag}-${n}`, displayName: `WCL ${tag} ${n}` })
      .returning({ id: schema.users.id }),
    "u"
  );
  const c = requireFirst(
    await db()
      .insert(schema.characters)
      .values({
        userId: must(u, "u").id,
        firstName: `${first}${tag}`,
        surname: "Logger",
        region: "eu",
        faction: "Horde",
        class: "Mage",
        mainRole: "ranged",
        spec: "Fire",
      })
      .returning({ id: schema.characters.id }),
    "c"
  );

  return { userId: must(u, "u").id, characterId: must(c, "c").id };
}

// A done raid with the given characters rostered (not benched).
async function raidWith(
  leaderUserId: string,
  characterIds: string[],
  startsAt = new Date(Date.now() - 2 * 86400_000)
) {
  const r = requireFirst(
    await db()
      .insert(schema.scheduledRaids)
      .values({
        communityId: must(await sampleCommunity(), "(await sampleCommunity())")
          .id,
        raidKey: "barrow-deeps",
        startsAt,
        lengthHours: 3,
        status: "done",
        leaderUserId,
        options: 1,
      })
      .returning({ id: schema.scheduledRaids.id }),
    "r"
  );

  createdRaidIds.push(must(r, "r").id);

  if (characterIds.length > 0) {
    await db()
      .insert(schema.raidRoster)
      .values(
        characterIds.map((characterId) => ({
          raidId: must(r, "r").id,
          characterId,
          benched: false,
        }))
      );
  }

  return must(r, "r").id;
}

const reportFor = (code: string, startsAt: Date, actors: string[]) => ({
  code,
  title: "test night",
  startTime: startsAt.getTime(),
  endTime: startsAt.getTime() + 3 * 3600_000,
  fights: [
    { id: 1, encounterID: 501, name: bossNames[0], kill: true },
    { id: 2, encounterID: 502, name: "Not A Boss Of Ours", kill: false },
  ],
  masterData: { actors: actors.map((name, i) => ({ id: i + 1, name })) },
});

function fakeWcl(
  over: Partial<IWclApi> & { report?: unknown; rankings?: unknown } = {}
): IWclApi {
  return {
    reportSummary: over.reportSummary ?? (() => Promise.resolve(over.report)),
    reportRankings:
      over.reportRankings ??
      (() => Promise.resolve(over.rankings ?? { data: [] })),
    recentReports:
      over.recentReports ??
      (() => Promise.resolve({ recentReports: { data: [] } })),
  };
}

describe("Warcraft Logs raid sync", () => {
  test("per-boss results and attendance are written; a leader's mark is never overwritten", async () => {
    const leader = await player("Lead");
    const a = await player("Alpha");
    const b = await player("Bravo");
    const outsider = await player("Outsider");
    const startsAt = new Date(Date.now() - 2 * 86400_000);
    const raidId = await raidWith(
      leader.userId,
      [a.characterId, b.characterId],
      startsAt
    );

    // Bravo was marked by a leader as cancelled in time; the log shows Bravo too, but the mark stands.
    await db().insert(schema.attendanceRecords).values({
      raidId,
      characterId: b.characterId,
      result: "cancelled_in_time",
      markedByUserId: leader.userId,
      markedAt: startsAt,
    });

    const code = "LogAaaa00001";
    const wcl = fakeWcl({
      report: reportFor(code, startsAt, [
        `Alpha${tag}`,
        `Bravo${tag}`,
        `Outsider${tag}`,
      ]),
      rankings: {
        data: [
          {
            encounter: { id: 501, name: bossNames[0] },
            roles: {
              dps: {
                characters: [
                  { name: `Alpha${tag}`, rankPercent: 72.6, amount: 4000 },
                  { name: "Nobody", rankPercent: 1 },
                ],
              },
            },
          },
        ],
      },
    });
    const res = await syncRaidLog(wcl, raidId, code, new Date());

    expect(res).toMatchObject({
      code,
      bossRows: 1,
      attended: 2,
      rosterSize: 2,
      rankingsError: null,
    });
    expect(res.unmatchedEncounters).toEqual(["Not A Boss Of Ours"]);

    const results = await db()
      .select()
      .from(schema.logResults)
      .where(eq(schema.logResults.raidId, raidId));

    expect(
      results.map((r) => [r.characterId, r.rankPercent, r.kill, r.reportCode])
    ).toEqual([[a.characterId, 73, true, code]]);

    const att = await db()
      .select()
      .from(schema.attendanceRecords)
      .where(eq(schema.attendanceRecords.raidId, raidId));
    const byChar = new Map(att.map((r) => [r.characterId, r]));

    expect(byChar.get(a.characterId)).toMatchObject({
      result: "attended",
      markedByUserId: null,
    });
    expect(byChar.get(b.characterId)?.result).toBe("cancelled_in_time");
    expect(byChar.get(b.characterId)?.markedByUserId).toBe(leader.userId);
    expect(byChar.has(outsider.characterId)).toBe(false);

    const [raid] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, raidId));

    expect(raid).toMatchObject({ logReportCode: code, logError: null });
    expect(must(raid, "raid").logSyncedAt).not.toBeNull();
  });

  test("when rankings are not served yet, attendance still comes from the log and the error is kept", async () => {
    const lead = await player("Lead2");
    const p = await player("Charlie");
    const startsAt = new Date(Date.now() - 3 * 86400_000);
    const raidId = await raidWith(lead.userId, [p.characterId], startsAt);
    const wcl = fakeWcl({
      report: reportFor("LogBbbb00002", startsAt, [`Charlie${tag}`]),
      reportRankings: () =>
        Promise.reject(
          new IntegrationError("unavailable", "Warcraft Logs query: HTTP 503")
        ),
    });
    const res = await syncRaidLog(wcl, raidId, "LogBbbb00002");

    expect(res.rankingsError).toContain("503");
    const [row] = await db()
      .select()
      .from(schema.attendanceRecords)
      .where(
        and(
          eq(schema.attendanceRecords.raidId, raidId),
          eq(schema.attendanceRecords.characterId, p.characterId)
        )
      );

    expect(row?.result).toBe("attended");
  });

  test("a rate limit while reading rankings is not swallowed: the job records it and retries later", async () => {
    const lead = await player("Lead3");
    const raidId = await raidWith(lead.userId, []);

    await db()
      .update(schema.scheduledRaids)
      .set({ logReportCode: "LogCccc00003" })
      .where(eq(schema.scheduledRaids.id, raidId));
    const wcl = fakeWcl({
      report: reportFor("LogCccc00003", new Date(), []),
      reportRankings: () =>
        Promise.reject(
          new IntegrationError(
            "rate_limited",
            "Warcraft Logs: rate limited",
            3600_000
          )
        ),
    });
    const out = await runWclRaidSync(raidId, { wcl });

    expect(out).toMatchObject({ status: "error" });
    const [raid] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, raidId));

    expect(raid?.logError).toContain("rate limited");
  });

  test("a raid with no code is left alone; no keys means no call at all", async () => {
    const lead = await player("Lead4");
    const raidId = await raidWith(lead.userId, []);

    expect(await runWclRaidSync(raidId, { wcl: fakeWcl() })).toEqual({
      status: "no-code",
    });
    expect(await runWclRaidSync(raidId, { wcl: null })).toEqual({
      status: "off",
    });
  });

  test("finding a report by the rostered characters' recent reports: one match is stored, two are not guessed", async () => {
    const lead = await player("Lead5");
    const a = await player("Delta");
    const b = await player("Echo");
    const startsAt = new Date(Date.now() - 4 * 86400_000);
    const single = await raidWith(
      lead.userId,
      [a.characterId, b.characterId],
      startsAt
    );
    const fit = {
      code: "FoundAAA0001",
      startTime: startsAt.getTime() + 60_000,
      endTime: startsAt.getTime() + 2 * 3600_000,
    };
    const recent = (name: string) =>
      Promise.resolve({
        recentReports: { data: name.startsWith("Delta") ? [fit] : [] },
      });
    const code = await findReportForRaid(
      fakeWcl({ recentReports: (name) => recent(name) }),
      single,
      "some-slug",
      "eu"
    );

    expect(code).toBe("FoundAAA0001");
    const [raid] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, single));

    expect(raid?.logReportCode).toBe("FoundAAA0001");

    const twice = await raidWith(lead.userId, [a.characterId], startsAt);
    const other = { ...fit, code: "FoundBBB0002" };
    const wcl = fakeWcl({
      recentReports: () =>
        Promise.resolve({ recentReports: { data: [fit, other] } }),
    });

    expect(await findReportForRaid(wcl, twice, "some-slug", "eu")).toBeNull();
    const [raid2] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, twice));

    expect(raid2?.logReportCode).toBeNull();
    expect(raid2?.logError).toContain("more than one report");
  });
});
