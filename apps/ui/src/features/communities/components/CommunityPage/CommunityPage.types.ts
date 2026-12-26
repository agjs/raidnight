export interface IRecentRaidRow {
  key: string;
  date: string;
  name: string;
  players: number;
}

export interface ICommunityStatsView {
  members: number;
  raidsPerWeek: number;
  raidsLastSixWeeks: number;
}

export interface ICommunityMissingView {
  kind: "missing";
}

export interface ICommunityFoundView {
  kind: "found";
  name: string;
  slug: string;
  sinceText: string;
  discordUrl: string | null;
  settingsPath: string;
  isAdmin: boolean;
  openPath: string;
  isMember: boolean;
  canAsk: boolean;
  hasAsked: boolean;
  onOpenAsk: () => void;
  aboutText: string | null;
  inside: boolean;
  recentRaids: IRecentRaidRow[];
  gameInvite: string | null;
  stats: ICommunityStatsView;
  asking: boolean;
  onCloseAsk: () => void;
}

export type ICommunityPageView = ICommunityMissingView | ICommunityFoundView;
