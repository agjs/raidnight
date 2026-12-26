export type RaidTab = "lineup" | "loot" | "week" | "attendance";

export interface IRaidTabsProps {
  /** Names the tab list for screen readers. */
  label: string;
  tab: RaidTab;
  picks: number;
  limit: number;
  hasAttendance: boolean;
  onSelect: (tab: RaidTab) => void;
}
