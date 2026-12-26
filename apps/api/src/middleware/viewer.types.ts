import { type MembershipRole } from "../lib/membership/membership-roles.constants";

export type Role = MembershipRole;

/*
 * Who is calling, and in which community. `role` and `communityId` are null when the caller is signed in but
 * not acting inside a community (their own profile, their list of communities, starting one).
 */
export interface IViewer {
  id: string;
  discordId: string;
  displayName: string;
  timeZone: string;
  platformOwner: boolean;
  communityId: string | null;
  communitySlug: string | null;
  role: Role | null;
  defaultPresetSlug: string | null;
}

/** A caller inside a community, as requireRole returns it. */
export type Member = IViewer & {
  communityId: string;
  communitySlug: string;
  role: Role;
};
