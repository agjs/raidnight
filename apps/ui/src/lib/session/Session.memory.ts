const TIMES_LATER_KEY = "raidnight.timesLater";

/**
 * Remembers, on this device, that the player chose to set their usual raid times later, so the site asks for
 * them once and not on every page. Kept per player: another player on the same device is still asked.
 */
export function rememberTimesLater(userId: string): void {
  try {
    window.localStorage.setItem(TIMES_LATER_KEY, userId);
  } catch {
    /* private mode: nothing is kept, so the player is asked again next time */
  }
}

export function saidTimesLater(userId: string): boolean {
  try {
    return window.localStorage.getItem(TIMES_LATER_KEY) === userId;
  } catch {
    return false;
  }
}
