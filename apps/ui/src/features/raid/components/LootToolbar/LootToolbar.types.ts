export type LootViewMode = "cards" | "list";

export interface ILootToolbarProps {
  query: string;
  onQueryChange: (query: string) => void;
  viewMode: LootViewMode;
  onViewModeChange: (viewMode: LootViewMode) => void;
}
