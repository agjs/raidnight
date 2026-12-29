/*
 * The record of a raid night, from the addon's report: the night in one line, the bosses in the order they were
 * fought, what the players did in the fights, and who got what. Choosing a boss shows its fights and its loot.
 */
import { Empty } from "@/components/ui/Empty/index";
import { Sub } from "@/components/ui/Sub/index";

import { COPY } from "@/features/raid/components/RaidRecord/RaidRecord.constants";
import { useRaidRecordView } from "@/features/raid/components/RaidRecord/RaidRecord.hooks";
import type { IRaidRecordProps } from "@/features/raid/components/RaidRecord/RaidRecord.types";
import { RecordBosses } from "@/features/raid/components/RecordBosses/index";
import { RecordLoot } from "@/features/raid/components/RecordLoot/index";
import { RecordNumbers } from "@/features/raid/components/RecordNumbers/index";

export function RaidRecord(props: IRaidRecordProps) {
  const view = useRaidRecordView(props);

  if (view === null) {
    return null;
  }

  if (!view.hasReport) {
    return (
      <Empty icon='record' title={COPY.emptyTitle}>
        {COPY.emptyText}
      </Empty>
    );
  }

  return (
    <div className='mb-9'>
      <Sub place='lead' tone='soft'>
        {view.night}
      </Sub>
      <div className='min-[1000px]:grid min-[1000px]:grid-cols-[210px_minmax(0,1fr)] min-[1000px]:items-start min-[1000px]:gap-x-8'>
        <RecordBosses
          bosses={view.bosses}
          selected={view.selected}
          onSelect={view.onSelect}
        />
        <div className='min-w-0'>
          <RecordNumbers
            numbers={view.numbers}
            whole={view.selected === null}
          />
          <RecordLoot
            awards={view.awards}
            loot={view.loot}
            whole={view.selected === null}
          />
        </div>
      </div>
    </div>
  );
}

export default RaidRecord;
