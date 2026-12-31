export type LootViewMode = "cards" | "list";

export interface IOwnedFilter {
  count: number;
  shown: boolean;
  onToggle: () => void;
}

export interface ILootToolbarProps {
  owned?: IOwnedFilter;
  query: string;
  onQueryChange: (query: string) => void;
  viewMode: LootViewMode;
  onViewModeChange: (viewMode: LootViewMode) => void;
}
