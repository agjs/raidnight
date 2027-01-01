import type { Ask } from "./lineup.types";
import { type Group, type Role } from "../../lib/roles/roles.types";

export const ROLE_WORD: Record<Role, string> = {
  tank: "tank",
  healer: "healer",
  melee: "melee",
  ranged: "ranged",
};

export const TITLE: Record<Ask["kind"], string> = {
  move: "Moved",
  bring: "Brought in",
  sit: "Sat out",
  group: "Moved to a group",
  swap: "Swapped",
  clear: "Pin cleared",
};

export const PINNED_BY_LEADER =
  "Pinned by the leader: the planner keeps this unless a leader clears it.";

// What a player does in a role, for "Oxhide heals on 8 bosses".
export const ROLE_VERB: Record<Role, string> = {
  tank: "tanks",
  healer: "heals",
  melee: "plays melee",
  ranged: "plays ranged",
};

// What a boss is short of, for "a tank short" and "2 healers short".
export const SHORT_OF: Record<Group, { one: string; many: string }> = {
  tank: { one: "a tank", many: "tanks" },
  healer: { one: "a healer", many: "healers" },
  damage: { one: "one damage", many: "damage" },
};

// A player's line when only their in-game group changed on a boss.
export const GROUP_CHANGED = "group changed";

// A player's line on a boss where a leader's change was undone.
export const CHANGE_UNDONE = "change undone";

// How long a player's notice of a line-up change waits, so a run of changes by the leader is told once.
export const LINEUP_NOTICE_WAIT_MS = 10 * 60 * 1000;
