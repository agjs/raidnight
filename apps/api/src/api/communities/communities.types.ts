import type { INVITE_EXPIRY_DAYS } from "./communities.constants";
import type * as schema from "../../clients/postgres/schema";
import type { CRESTS } from "../../lib/crests/crests.constants";
import type { ClassName, IWanted } from "../../lib/recruiting/recruiting.types";
import type { Group } from "../../lib/roles/roles.types";
import type { IRichTextDoc } from "../../lib/rich-text/rich-text.types";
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

/** Places a raid still has open in one role, on the boss that is furthest from full. */
export interface IOpenGroup {
  group: Group;
  short: number;
}

/** A leader who put their own character on the page, to be whispered in the game. */
export interface IContact {
  name: string;
  cls: string;
}

/**
 * A community's own page: the card, and what someone who thinks about joining wants to know. Anyone may read it, so
 * it holds no id of a raid (a raid's id invites to the community) and no name of a player but the contact's.
 */
export interface ICommunityPage extends Omit<ICommunityCard, "recentRaids"> {
  aboutDoc: IRichTextDoc | null;
  recruiting: IWanted[];
  contact: IContact | null;
  upcomingRaids: { name: string; startsAt: string; needed: IOpenGroup[] }[];
  roster: { cls: string; group: Group; players: number }[];
  recentRaids: {
    name: string;
    startsAt: string;
    players: number;
    bosses: number;
    /** Null when nobody handed in the raid's record. */
    bossesKilled: number | null;
  }[];
}

/** What a person sends when they ask to join. The document is checked by cleanRichText. */
export interface IApplicationInput {
  message?: string | null;
  messageDoc?: unknown;
  groups?: Group[];
  weekdays?: number[];
  characterId?: string | null;
}

export interface IRecruitingInput {
  recruiting: { cls: ClassName; group: Group; level: IWanted["level"] }[];
  /** Whether the leader saving this wants their own character on the page. */
  contact: boolean;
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
  aboutDoc?: unknown;
  discordUrl?: string | null;
  gameInvite?: string | null;
  listed?: boolean;
  crest?: string;
}

/** How a person came into a community: the community's invite link, or the link of one of its open raids. */
export type Door = { by: "invite" } | { by: "raid_link"; raidId: string };
