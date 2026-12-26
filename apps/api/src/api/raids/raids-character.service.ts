import { characterRows } from "./raids-availability.service";
import { type ICharacterRow } from "./raids-detail.types";
import { ApiErrors } from "../../lib/errors";
import { type Member } from "../../middleware/viewer.types";

/** The character a member brings to this raid's community. Throws until they have made one. */
export async function characterOf(
  viewerMember: Member
): Promise<{ viewerMember: Member; char: ICharacterRow }> {
  const rows = await characterRows(viewerMember.communityId);
  const char = rows.find((entry) => entry.userId === viewerMember.id);

  if (!char) {
    throw ApiErrors.conflict("make a character first");
  }

  return { viewerMember, char };
}
