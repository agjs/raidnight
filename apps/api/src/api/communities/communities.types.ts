import type { INVITE_EXPIRY_DAYS } from "./communities.constants";
import type * as schema from "../../clients/postgres/schema";
import type { CRESTS } from "../../lib/crests/crests.constants";
import type { ROLE } from "../../lib/membership/membership-roles.constants";

export type CrestKey = (typeof CRESTS)[number]["key"];

export type InviteExpiry = keyof typeof INVITE_EXPIRY_DAYS;

export type CommunityRow = typeof schema.communities.$inferSelect;

export type PublicState = "private" | "waiting" | "public" | "declined";

export type DecisionStatus = "accepted" | "declined";

export interface ICommunityCard {
  slug: string;
  name: string;
  crest: CrestKey;
  about: string | null;
  discordUrl: string | null;
  /** True only when it is public: asked for and approved. */
  listed: boolean;
  publicState: PublicState;
  /** Only members get it. */
  gameInvite: string | null;
  members: number;
  raidsLastSixWeeks: number;
  raidsPerWeek: number;
  since: string;
  recentRaids: { name: string; startsAt: string; players: number }[];
  /** What the person looking is to this community: a member, someone who asked, or neither. */
  you: typeof ROLE.member | "asked" | "none";
}

export interface IFinishedRaid {
  id: string;
  startsAt: Date;
  name: string;
}

export interface IJoiningPerson {
  id: string;
  displayName: string;
}

export interface IInviteTarget {
  community: CommunityRow | null;
  problem: "invalid" | "expired" | null;
}

export type CommunityChanges = Partial<typeof schema.communities.$inferInsert>;

export interface IUpdateCommunityInput {
  name?: string;
  about?: string | null;
  discordUrl?: string | null;
  gameInvite?: string | null;
  listed?: boolean;
  crest?: string;
}

/** How a person came into a community: the community's invite link, or the link of one of its open raids. */
export type Door = { by: "invite" } | { by: "raid_link"; raidId: string };
