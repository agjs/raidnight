import type { GetBody } from "@/lib/api/client.types";
import type { paths as IPaths } from "@/lib/api/schema";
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

/** One community's own page, as anyone may read it. */
export type ICommunityPageBody = GetBody<"/api/communities/{slug}">;

/** What a person sends when they apply to a community. */
export type IApplicationBody = NonNullable<
  NonNullable<
    IPaths["/api/communities/{slug}/requests"]["post"]["requestBody"]
  >["content"]["application/json"]
>;

/** What a leader sees where they choose who the community looks for, and what they save. */
export type IRecruitingBody = GetBody<"/api/lead/recruiting">;

export type IRecruitingSaveBody = NonNullable<
  IPaths["/api/lead/recruiting"]["put"]["requestBody"]
>["content"]["application/json"];

/** One kind of player a community looks for. */
export type IWanted = ICommunityPageBody["recruiting"][number];
