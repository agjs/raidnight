export type RaidTab = "lineup" | "loot" | "teams" | "record" | "attendance";

export interface IRaidTabsProps {
  /** Names the tab list for screen readers. */
  label: string;
  tab: RaidTab;
  picks: number;
  limit: number;
  /** The raid is over or has a report from the addon: its record can be opened. */
  hasRecord: boolean;
  hasAttendance: boolean;
  onSelect: (tab: RaidTab) => void;
}
