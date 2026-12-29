import { useState } from "react";

import { COPY } from "@/features/raid/components/RecordLoot/RecordLoot.constants";
import type {
  IRecordLootProps,
  IRecordLootView
} from "@/features/raid/components/RecordLoot/RecordLoot.types";
import {
  toLootGroups,
  toLootRows
} from "@/features/raid/components/RecordLoot/RecordLoot.utils";

export function useRecordLoot({
  awards,
  loot,
  whole
}: IRecordLootProps): IRecordLootView {
  const [isOtherOpen, setOtherOpen] = useState(false);
  const other = toLootRows(
    awards.filter((award) => !award.gear),
    loot
  );
  const none = whole ? COPY.none : COPY.noneHere;

  return {
    groups: toLootGroups(awards, loot, whole),
    other,
    otherLabel: `${COPY.other}${COPY.separator}${String(other.length)}`,
    isOtherOpen,
    onToggleOther: () => {
      setOtherOpen((open) => !open);
    },
    empty: awards.length === 0 ? none : null
  };
}
