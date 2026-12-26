import {
  ROLE,
  type MembershipRole,
} from "../../lib/membership/membership-roles.constants";

export const OUT_OF_DATE = "this button is out of date";

// The roles that may decide for a raid: a leader or an admin of the community.
export const LEADER_ROLES: readonly MembershipRole[] = [
  ROLE.leader,
  ROLE.admin,
];
