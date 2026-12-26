// The roles a person can hold in a community. Use ROLE.admin etc., never the raw string.
export const ROLE = {
  admin: "admin",
  leader: "leader",
  helper: "helper",
  member: "member",
} as const;

export type MembershipRole = (typeof ROLE)[keyof typeof ROLE];
