/*
 * The run: signs in, finds the two raids on the calendar, runs every section in order and prints the summary.
 */
import { assert } from "./assert";
import { signInClients } from "./clients";
import { ORIGIN } from "./config";
import type { ISmokeContext } from "./context";
import { calendarRows } from "./raids";
import { type IResults, createCheck } from "./runner";
import { runCommunityChecks } from "./sections/community";
import { runLeaderChecks } from "./sections/leader";
import { runLineUpChecks } from "./sections/lineUp";
import { runPlannerChecks } from "./sections/planner";
import { runRaidChecks } from "./sections/raidPlan";
import { runRefusalChecks } from "./sections/refusals";
import { runSessionChecks } from "./sections/session";
import { runSignOutChecks } from "./sections/signOut";

function findRaidId(
  rows: { key: string; raidId: string }[],
  key: string
): string {
  return rows.find((r) => r.key === key)?.raidId ?? "";
}

export async function runSmoke(): Promise<void> {
  console.log(`Smoke test against ${ORIGIN}\n`);

  const clients = await signInClients(ORIGIN);
  const rows = await calendarRows(clients.member);
  const hyjalId = findRaidId(rows, "hyjal-summit");
  const barrowId = findRaidId(rows, "barrow-deeps");
  const hyjalRow = rows.find((r) => r.raidId === hyjalId);

  assert(
    hyjalRow?.status === "proposed",
    "Hyjal Summit must be proposed: reset with bun run db:dev-seed first"
  );

  const results: IResults = { passed: 0, failures: [] };
  const ctx: ISmokeContext = {
    origin: ORIGIN,
    ...clients,
    hyjalId,
    barrowId,
    check: createCheck(results)
  };

  await runSessionChecks(ctx);
  await runRaidChecks(ctx);
  await runRefusalChecks(ctx);
  await runLeaderChecks(ctx);
  await runSignOutChecks(ctx);
  await runPlannerChecks(ctx);
  await runLineUpChecks(ctx);
  await runCommunityChecks(ctx);

  console.log(
    `\n${String(results.passed)} passed, ${String(results.failures.length)} failed`
  );

  if (results.failures.length === 0) {
    return;
  }

  console.log(`failed: ${results.failures.join("; ")}`);
  process.exit(1);
}
