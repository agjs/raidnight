import { useMemo, useState } from "react";

import { readOwned, saveOwned } from "@/lib/loot/loot.owned";

import type { IRaidColumnsProps } from "@/features/raid/components/RaidColumns/RaidColumns.types";

export function useRaidColumns({
  tab,
  plan,
  character,
  loot,
  ended,
  editRole
}: IRaidColumnsProps) {
  // RaidColumns is keyed by character. The two tabs share one set of marks.
  const [markedOwned, setMarkedOwned] = useState(() => readOwned(character.id));

  const toggleOwned = (id: number) => {
    if (character.id === undefined) {
      return;
    }

    const next = new Set(markedOwned);

    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }

    setMarkedOwned(next);
    saveOwned(character.id, next);
  };

  const [isLineUpOpen, setLineUpOpen] = useState(false);
  // a player who only reads the line-up; those who edit it always get it whole
  const isLoot = tab === "loot";
  const sideTab: "lineup" | "loot" = isLoot ? "loot" : "lineup";

  return {
    loot: useMemo(
      () => (loot ? { ...loot, markedOwned } : undefined),
      [loot, markedOwned]
    ),
    onToggleOwned:
      ended || character.id === undefined ? undefined : toggleOwned,
    isHidden: tab === "attendance" || tab === "record",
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
