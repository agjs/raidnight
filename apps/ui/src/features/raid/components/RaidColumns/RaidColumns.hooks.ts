import type { IRaidColumnsProps } from "@/features/raid/components/RaidColumns/RaidColumns.types";

export function useRaidColumns({ tab, plan, ended }: IRaidColumnsProps) {
  const isLoot = tab === "loot";
  const sideTab: "lineup" | "loot" = isLoot ? "loot" : "lineup";

  return {
    isHidden: tab === "attendance" || tab === "week" || tab === "record",
    isLoot,
    sideTab,
    canChange: plan.yourStanding !== "out" && !ended
  };
}
