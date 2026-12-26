const LAST_SLUG_KEY = "raidnight.community";

/**
 * Remembers the community the player was last in, so pages outside any community keep its menu.
 */
export function rememberSlug(slug: string): void {
  try {
    window.localStorage.setItem(LAST_SLUG_KEY, slug);
  } catch {
    /* private mode: the menu falls back to the first community */
  }
}

export function lastSlug(): string | null {
  try {
    return window.localStorage.getItem(LAST_SLUG_KEY);
  } catch {
    return null;
  }
}
