import type { CommunityRole, StaffRole } from "@/lib/community/Community.types";

export const ROLE_FROM_SERVER: Record<string, CommunityRole> = {
  admin: "Leader",
  leader: "Leader",
  helper: "Helper",
  member: "Member"
};

export const ROLE_TO_SERVER: Record<CommunityRole, StaffRole> = {
  Leader: "leader",
  Helper: "helper",
  Member: "member"
};
