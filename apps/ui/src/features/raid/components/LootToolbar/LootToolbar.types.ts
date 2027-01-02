export type LootViewMode = "cards" | "list";

export interface ILootToolbarProps {
  gearReadAt: string | undefined;
  query: string;
  onQueryChange: (query: string) => void;
  viewMode: LootViewMode;
  onViewModeChange: (viewMode: LootViewMode) => void;
}
