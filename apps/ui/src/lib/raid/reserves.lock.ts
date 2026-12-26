/**
 * Reserves lock by themselves when the raid starts. A leader's choice, when made, wins.
 */
export function isLocked(
  started: boolean,
  leaderLock: boolean | null
): boolean {
  if (leaderLock === null) {
    return started;
  }

  return leaderLock;
}
