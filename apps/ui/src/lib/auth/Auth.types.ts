import type { GetBody } from "@/lib/api/client.types";
import type { CommunityRole } from "@/lib/community/Community.types";

/** A development sign-in choice: one of the dev-seed users. */
export interface IDevUser {
  id: string;
  name: string;
  role: CommunityRole;
}

/** The sign-in methods the server offers, and whether signing in also adds the player to its Discord server. */
export type IAuthMethods = GetBody<"/api/auth/methods">;

export type IDevUsersBody = GetBody<"/api/dev/users">;
