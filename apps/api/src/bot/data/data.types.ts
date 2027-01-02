import { type ICharacterRow, type RaidRow } from "../../api/raids";
import { type INightProgress } from "../../lib/raid-nights/raid-nights.types";
import { type MembershipRole } from "../../lib/membership/membership-roles.constants";

/*
 * A player's membership in one community: the role and character they have there.
 */
export interface IPlayerMembership {
  communityId: string;
  role: MembershipRole;
  character: ICharacterRow | null;
}

/*
 * A player as the bot sees them. A person can be in several communities, with a role and a character in each;
 * `role` and `character` are the ones of the community a message or button is about (see `inCommunity`), or of
 * the first community when nothing names one.
 */
export interface IPlayer {
  id: string;
  discordId: string;
  displayName: string;
  timeZone: string;
  messagesOff: boolean;
  role: MembershipRole;
  character: ICharacterRow | null;
  memberships: IPlayerMembership[];
}

export interface IRaidInfo {
  raid: RaidRow;
  name: string;
  size: number;
  bosses: { id: number; name: string; guide: string | null }[];
  community: string;
  // on a later night of a raid: which night, and how far the raid had come
  progress?: INightProgress;
}
