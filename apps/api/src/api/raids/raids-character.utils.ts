import { characterOf } from "./raids-character.service";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole } from "../../middleware/viewer";
import { type IViewer } from "../../middleware/viewer.types";

/** Requires a member signed in to a community, then their character there. */
export async function myCharacterOrThrow(viewer: IViewer | null | undefined) {
  return characterOf(requireRole(viewer, ROLE.member));
}
