import type { ChangeEvent } from "react";

import type { ICommunityRowData } from "@/features/communities/components/CommunityTable/CommunityTable.types";

export interface ICommunitiesEmptyView {
  kind: "none";
}

export interface ICommunitiesListView {
  kind: "list";
  rows: ICommunityRowData[];
  shownRows: ICommunityRowData[];
}

export interface ICommunitiesPageView {
  isPlatformOwner: boolean;
  totalCount: number;
  query: string;
  onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  starting: boolean;
  onStart: () => void;
  onCloseStart: () => void;
  onOpenRow: (slug: string, isOwn: boolean) => void;
  list: ICommunitiesListView | ICommunitiesEmptyView;
}
