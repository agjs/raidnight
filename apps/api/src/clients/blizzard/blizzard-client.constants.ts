/*
 * Blizzard profile API for WoW: Forever. Client credentials (no user sign-in). Endpoints and namespaces
 * come from docs/research/apis.md and are NOT yet confirmed with real keys; see the README checklist.
 */
export const REGIONS = ["us", "eu", "kr", "tw"] as const;

export const TOKEN_URL = "https://oauth.battle.net/token";
