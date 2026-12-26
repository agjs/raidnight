export const ROLE_WORD = {
  admin: "Admin",
  leader: "Leader",
  helper: "Helper",
  member: "Member"
} as const;

export const ROLE_ICON = {
  admin: "crown",
  leader: "crown",
  helper: "layers",
  member: "players"
} as const;

/** The roles an admin can give here, in the order of the segmented row. */
export const SEGMENT = ["member", "helper", "leader"] as const;
