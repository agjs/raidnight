/*
 * Leader checks, in the order the run has always used: the planning and people checks, then the raid's own actions.
 */
import type { ISmokeContext } from "../context";
import { runLeaderPeopleChecks } from "./leaderPeople";
import { runLeaderPlanningChecks } from "./leaderPlanning";
import { runLeaderRaidChecks } from "./leaderRaid";

export async function runLeaderChecks(ctx: ISmokeContext): Promise<void> {
  await runLeaderPlanningChecks(ctx);
  await runLeaderPeopleChecks(ctx);
  await runLeaderRaidChecks(ctx);
}
