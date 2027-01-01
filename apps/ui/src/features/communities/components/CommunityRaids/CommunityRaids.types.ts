import type { ReactNode } from "react";

import type { RoleGroup } from "@/lib/game/specs";

import type { ICommunityPageBody } from "@/features/communities/Communities.types";

export interface ICommunityRaidsProps {
  upcoming: ICommunityPageBody["upcomingRaids"];
  recent: ICommunityPageBody["recentRaids"];
  /** What stands between the raids to come and the ones played. */
  children?: ReactNode;
}

export interface IUpcomingRaidRow {
  key: string;
  name: string;
  when: string;
  needed: { group: RoleGroup; text: string }[];
}

export interface IRecentRaidRow {
  key: string;
  date: string;
  name: string;
  /** "8 of 9", or null when nobody handed in the raid's record. */
  bosses: string | null;
  players: number;
}

export interface ICommunityRaidsView {
  upcoming: IUpcomingRaidRow[];
  recent: IRecentRaidRow[];
}
