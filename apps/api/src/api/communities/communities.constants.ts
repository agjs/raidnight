import { type InviteExpiry } from "./communities.types";

/*
 * Communities and who is in them: starting one, joining with an invite link, the list a person sees, and
 * the invite link itself. A person and their characters are global; a membership is what they are in one group.
 */
export const INVITE_EXPIRY_DAYS = { never: null, "7d": 7, "30d": 30 } as const;

export const DEFAULT_INVITE_EXPIRY: InviteExpiry = "30d";

const DAY_MS = 24 * 60 * 60 * 1000;

export const INVITE_DAY_MS = DAY_MS;

// ---- the community's own page, the list of communities, and asking to join ---------------------------
export const OPEN_REQUESTS_PER_PERSON = 5;

export const JOIN_MESSAGE_MAX = 280;

// ---- the recent raids shown on a card: a six-week window ------------------------------------------
export const RECENT_WINDOW_WEEKS = 6;

export const SIX_WEEKS_MS = 7 * RECENT_WINDOW_WEEKS * DAY_MS;

export const RECENT_RAIDS_SHOWN = 5;

// how many of the raids to come a community's page lists
export const UPCOMING_RAIDS_SHOWN = 5;

export const LISTED_COMMUNITIES_LIMIT = 200;

// ---- a raid's own link invites while the raid is open: not ended ("done") and not cancelled ---------
export const OPEN_RAID_STATUSES = ["proposed", "confirmed"] as const;
