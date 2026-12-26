import type { GetBody } from "@/lib/api/client.types";
import type { CommunityRole } from "@/lib/community/Community.types";

/** A development sign-in choice: one of the dev-seed users. */
export interface IDevUser {
  id: string;
  name: string;
  role: CommunityRole;
}

export type IDevUsersBody = GetBody<"/api/dev/users">;
