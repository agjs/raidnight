import { type Role } from "./viewer.types";

// Who is calling: the session cookie, resolved to a user on every request.
export const SESSION_COOKIE = "rp_session";

export const SESSION_DAYS = 30;

export const COMMUNITY_HEADER = "x-community";

// Roles are per community: admin passes every leader check; leader passes helper checks.
export const RANK: Record<Role, number> = {
  member: 0,
  helper: 1,
  leader: 2,
  admin: 3,
};
