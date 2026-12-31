const KEY = "raidnight.entry-notice.";

/*
 * Remembers that the player closed a raid's entry notice, in this browser. It is kept by the state the notice was
 * in, so a notice that changes (the game is read, the quests are finished) is shown again.
 */
export function closeEntryNotice(raidId: string, state: string): void {
  try {
    window.localStorage.setItem(`${KEY}${raidId}`, state);
  } catch {
    /* private mode: the notice comes back on the next visit */
  }
}

export function isEntryNoticeClosed(raidId: string, state: string): boolean {
  try {
    return window.localStorage.getItem(`${KEY}${raidId}`) === state;
  } catch {
    return false;
  }
}
