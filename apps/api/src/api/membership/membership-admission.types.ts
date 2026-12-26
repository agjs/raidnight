/*
 * What happens when a Discord identity signs in. Anyone may sign in: a person with no community yet can start
 * one or open an invite link. A sign-in that came through a valid invite link joins that community.
 * Discord ids in ADMIN_DISCORD_IDS are the platform's owners.
 */
export interface IAdmission {
  userId: string;
  created: boolean;
  joinedSlug: string | null;
}

export interface IIdentity {
  discordId: string;
  displayName: string;
  timeZone: string;
  invite: string | null;
  // injectable for tests; defaults to the environment
  adminDiscordIds?: string[];
}

export type Identity = IIdentity;
