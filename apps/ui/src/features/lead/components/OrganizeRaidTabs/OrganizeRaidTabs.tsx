// The raids of the next days as tabs: the chosen one is the raid the steps below are for.
import { Icon } from "@/components/ui/Icon/index";
import { Tab, TabCount, Tabs } from "@/components/ui/Tabs/index";

import { useOrganizeRaidTabs } from "@/features/lead/components/OrganizeRaidTabs/OrganizeRaidTabs.hooks";
import type { IOrganizeRaidTabsProps } from "@/features/lead/components/OrganizeRaidTabs/OrganizeRaidTabs.types";

function RaidTabList({ tabs }: IOrganizeRaidTabsProps) {
  return tabs.map((tab) => (
    <Tab key={tab.raidId} on={tab.isOn} onClick={tab.onSelect}>
      <Icon name='raid' />
      {tab.name}
      <TabCount>{tab.dayLabel}</TabCount>
    </Tab>
  ));
}

export function OrganizeRaidTabs(props: IOrganizeRaidTabsProps) {
  const view = useOrganizeRaidTabs(props);

  return (
    <Tabs as='nav' bar aria-label={view.label}>
      <RaidTabList tabs={view.tabs} />
    </Tabs>
  );
}

export default OrganizeRaidTabs;
