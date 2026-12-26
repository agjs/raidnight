import { ApiErrors } from "../../lib/errors";
import { ROLES } from "../../lib/roles/roles.constants";
import { type Role } from "../../lib/roles/roles.types";
import { type Slot } from "../../lib/lineup-edit/lineup-edit.types";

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
