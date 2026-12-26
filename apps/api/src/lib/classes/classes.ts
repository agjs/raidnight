import {
  CLASSES,
  LETTER_ROLE,
  CLASS_ROLE_LETTERS,
  SPEC_BY_LETTER,
} from "./classes.constants";
import { type Role } from "../roles/roles.types";

export function rolesOf(cls: string): Role[] {
  return Array.from(CLASS_ROLE_LETTERS[cls] ?? "").flatMap((letter) => {
    const role = LETTER_ROLE[letter];

    return role === undefined ? [] : [role];
  });
}

export function defaultSpec(cls: string, role: Role): string | undefined {
  const letter = Object.keys(LETTER_ROLE).find(
    (key) => LETTER_ROLE[key] === role
  );

  return letter === undefined ? undefined : SPEC_BY_LETTER[cls]?.[letter];
}

// The role a spec plays for its class (the spec names are the ones in SPEC_BY_LETTER).
export function roleOfSpecFor(cls: string, spec: string): Role | undefined {
  const letter = Object.entries(SPEC_BY_LETTER[cls] ?? {}).find(
    ([, name]) => name === spec
  )?.[0];

  return letter === undefined ? undefined : LETTER_ROLE[letter];
}

export function isClass(cls: string): boolean {
  return CLASSES.some((known) => known === cls);
}
