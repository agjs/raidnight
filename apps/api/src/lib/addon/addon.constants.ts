/*
 * The Raid Night addon: the text that travels between the site and the game, and what a report means. Pure.
 *
 * A leader copies the raid's plan from the site into the addon, and after the raid pastes the addon's report
 * back. Both are the same envelope (the addon's Core/Codec.lua is the other half):
 *
 *   RN1:<Adler-32 of the JSON, 8 hex digits>:<base64 of the JSON>
 *
 * Nothing in a pasted report is trusted: `readReport` checks every field and every limit, and what a report
 * changes is worked out here from the raid's own roster, so a report can only speak about that raid's players.
 */
export const PREFIX = "RN1";

// The same envelope with the JSON deflated by the game first, which the addon uses when its client can.
export const PACKED_PREFIX = "RNZ1";

export const MAX_TEXT = 400_000;

// The most JSON a deflated text may unfold into: far above the largest report, far below what would hurt.
export const MAX_JSON = 2_000_000;

export const MAX_GROUPS = 8;

// ---------- the report (addon to site) ----------
export const HOWS = ["reserve", "roll", "held", "given", "looted"] as const;

export const LIMITS = {
  people: 200,
  pulls: 150,
  checks: 60,
  loot: 400,
  rows: 200,
};

export { UUID_RE } from "../ids/ids.constants";
