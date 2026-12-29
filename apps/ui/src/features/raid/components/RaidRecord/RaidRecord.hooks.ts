import { useState } from "react";

import { useRaidRecord } from "@/features/raid/Raid.queries";
import type {
  IRaidRecordProps,
  IRaidRecordView
} from "@/features/raid/components/RaidRecord/RaidRecord.types";
import { nightText } from "@/features/raid/components/RaidRecord/RaidRecord.utils";

/** Null until the record has arrived. */
export function useRaidRecordView({
  raidId,
  loot
}: IRaidRecordProps): IRaidRecordView | null {
  const { data: record } = useRaidRecord(raidId);
  const [selected, setSelected] = useState<string | null>(null);

  if (!record) {
    return null;
  }

  // a boss chosen on another raid's record is not one of this raid's: the whole raid is shown
  const boss = record.bosses.find((entry) => entry.key === selected);

  return {
    hasReport: record.hasReport,
    night: nightText(record.night),
    bosses: record.bosses,
    selected: boss?.key ?? null,
    onSelect: setSelected,
    numbers: boss?.numbers ?? record.whole,
    awards:
      boss === undefined
        ? record.loot
        : record.loot.filter((award) => award.bossKey === boss.key),
    loot
  };
}
