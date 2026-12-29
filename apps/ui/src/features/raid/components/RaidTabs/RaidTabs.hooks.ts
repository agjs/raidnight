import type {
  IRaidTabsProps,
  RaidTab
} from "@/features/raid/components/RaidTabs/RaidTabs.types";

export function useRaidTabs({ tab, onSelect }: IRaidTabsProps) {
  const itemFor = (target: RaidTab) => ({
    isOn: tab === target,
    onSelect: () => {
      onSelect(target);
    }
  });

  return {
    lineUp: itemFor("lineup"),
    loot: itemFor("loot"),
    week: itemFor("week"),
    record: itemFor("record"),
    attendance: itemFor("attendance")
  };
}
