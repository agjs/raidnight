/*
 * Line-up checks on Barrow Deeps, in the order the run has always used: moves first, then sit-outs and leader changes.
 */
import type { ISmokeContext } from "../context";
import { runLineUpMoveChecks } from "./lineUpMoves";
import { runLineUpSitOutChecks } from "./lineUpSitOut";

export async function runLineUpChecks(ctx: ISmokeContext): Promise<void> {
  await runLineUpMoveChecks(ctx);
  await runLineUpSitOutChecks(ctx);
}
