import type { Ask } from "./lineup.types";
import { type Role } from "../../lib/roles/roles.types";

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
