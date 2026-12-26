/*
 * Writes Warcraft Logs results for one raid: per-boss results into log_results, and attendance where a log
 * shows a player. A leader's mark (or any existing attendance row) is never overwritten: log attendance is
 * insert-only. Failures are returned or recorded on the raid row, never thrown past the job.
 */
export interface ILogSyncResult {
  code: string;
  fights: number;
  bossRows: number;
  attended: number;
  rosterSize: number;
  unmatchedEncounters: string[];
  unmatchedNames: string[];
  rankingsError: string | null;
}
