import { Icon } from "@/components/ui/Icon/index";
import { Tab, TabCount, Tabs } from "@/components/ui/Tabs/index";

import { COPY } from "@/features/raid/components/RaidTabs/RaidTabs.constants";
import { useRaidTabs } from "@/features/raid/components/RaidTabs/RaidTabs.hooks";
import type { IRaidTabsProps } from "@/features/raid/components/RaidTabs/RaidTabs.types";

export function RaidTabs(props: IRaidTabsProps) {
  const { lineUp, loot, week, record, attendance } = useRaidTabs(props);

  return (
    <Tabs bar role='tablist' aria-label={props.label}>
      <Tab
        role='tab'
        on={lineUp.isOn}
        aria-selected={lineUp.isOn}
        onClick={lineUp.onSelect}
      >
        <Icon name='users' />
        {COPY.lineUp}
      </Tab>
      <Tab
        role='tab'
        on={loot.isOn}
        aria-selected={loot.isOn}
        onClick={loot.onSelect}
      >
        <Icon name='loot' />
        <span className='max-[760px]:hidden'>{COPY.lootWide}</span>
        <span className='hidden max-[760px]:inline'>{COPY.loot}</span>
        <TabCount>
          {props.picks}
          {COPY.of}
          {props.limit}
        </TabCount>
      </Tab>
      <Tab
        role='tab'
        on={week.isOn}
        aria-selected={week.isOn}
        onClick={week.onSelect}
      >
        <Icon name='calendar' />
        {COPY.week}
      </Tab>
      {props.hasRecord && (
        <Tab
          role='tab'
          on={record.isOn}
          aria-selected={record.isOn}
          onClick={record.onSelect}
        >
          <Icon name='record' />
          {COPY.record}
        </Tab>
      )}
      {props.hasAttendance && (
        <Tab
          role='tab'
          on={attendance.isOn}
          aria-selected={attendance.isOn}
          onClick={attendance.onSelect}
        >
          <Icon name='attendance' />
          {COPY.attendance}
        </Tab>
      )}
    </Tabs>
  );
}

export default RaidTabs;
