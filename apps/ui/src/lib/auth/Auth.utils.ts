import type { IDevUser, IDevUsersBody } from "@/lib/auth/Auth.types";
import { ROLE_FROM_SERVER } from "@/lib/community/Community.roles";

export function toDevUsers(users: IDevUsersBody): IDevUser[] {
  return users.map((u) => ({
    id: u.id,
    name: u.displayName,
    role: ROLE_FROM_SERVER[u.role] ?? "Member"
  }));
}
