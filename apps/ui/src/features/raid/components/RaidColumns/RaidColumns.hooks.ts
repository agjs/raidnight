import { useState } from "react";

import type { IRaidColumnsProps } from "@/features/raid/components/RaidColumns/RaidColumns.types";

export function useRaidColumns({
  tab,
  plan,
  ended,
  editRole
}: IRaidColumnsProps) {
  const [isLineUpOpen, setLineUpOpen] = useState(false);
  // a player who only reads the line-up; those who edit it always get it whole
  const isLoot = tab === "loot";
  const sideTab: "lineup" | "loot" = isLoot ? "loot" : "lineup";

  return {
    isHidden: tab === "attendance" || tab === "week" || tab === "record",
    isLoot,
    isReader: editRole === null,
    // the short list stands in for the full line-up until the reader opens it
    isShort: editRole === null && !isLineUpOpen,
    onOpenLineUp: () => {
      setLineUpOpen(true);
    },
    sideTab,
    canChange: plan.yourStanding !== "out" && !ended
  };
}
