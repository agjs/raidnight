import type { PublicState } from "@/lib/community/Community.types";

/** A community that asked to be public, as the platform's owner reviews it. */
export interface ICommunityToReview {
  id: string;
  slug: string;
  name: string;
  crest?: string;
  about: string | null;
  discordUrl: string | null;
  members: number;
  startedBy: string;
  since: string;
}

/** A community as the list and its own page show it. */
export interface ICommunityCard {
  slug: string;
  name: string;
  crest?: string;
  about: string | null;
  discordUrl: string | null;
  /** The invite to the in-game community. Only members get it. */
  gameInvite: string | null;
  /** True only when it is public: asked for and approved. */
  listed: boolean;
  publicState: PublicState;
  members: number;
  raidsLastSixWeeks: number;
  raidsPerWeek: number;
  /** ISO time the community was started. */
  since: string;
  recentRaids: { name: string; startsAt: string; players: number }[];
  /** What the signed-in player is to it. */
  you: "member" | "asked" | "none";
}

/** One of the player's own communities, with their role and the next raid planned there. */
export interface IMyCommunityCard extends ICommunityCard {
  role: "admin" | "leader" | "helper" | "member";
  nextRaid: { name: string; startsAt: string; confirmed: boolean } | null;
}
