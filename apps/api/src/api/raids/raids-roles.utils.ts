import { ApiErrors } from "../../lib/errors";
import { ROLES } from "../../lib/roles/roles.constants";
import { type Role } from "../../lib/roles/roles.types";
import { type Slot } from "../../lib/lineup-edit/lineup-edit.types";
import { type PlanRow } from "./raids-detail.types";

// Stored role columns are plain text: these guards turn them into the typed roles where they are read.
export function isRole(value: string): value is Role {
  return ROLES.some((role) => role === value);
}

export function isSlot(value: string): value is Slot {
  return value === "out" || isRole(value);
}

export function slotOf(value: string): Slot {
  if (!isSlot(value)) {
    throw ApiErrors.internal(`expected a line-up role, found "${value}"`);
  }

  return value;
}

/** The role a player has in a raid: the one they play on most bosses, or their main role when they play none. */
export function roleMostPlayed(
  plan: readonly Pick<PlanRow, "characterId" | "role">[],
  character: { id: string; mainRole: Role }
): Role {
  const played = plan
    .filter((row) => row.characterId === character.id)
    .map((row) => row.role);
  const count = (role: Role) => played.filter((other) => other === role).length;
  const [most] = ROLES.toSorted(
    (first, second) => count(second) - count(first)
  );

  return most !== undefined && count(most) > 0 ? most : character.mainRole;
}
