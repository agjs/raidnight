/** Your reserves for the raid: what you picked, when the picks lock, and the leader's lock controls. */
import { Icon } from "@/components/ui/Icon/index";

import { PicksCard } from "@/features/raid/components/PicksCard/index";
import { PicksLeaderCard } from "@/features/raid/components/PicksLeaderCard/index";
import { COPY } from "@/features/raid/components/PicksPanel/PicksPanel.constants";
import { usePicksPanel } from "@/features/raid/components/PicksPanel/PicksPanel.hooks";
import type { IPicksPanelProps } from "@/features/raid/components/PicksPanel/PicksPanel.types";

export function PicksPanel(props: IPicksPanelProps) {
  const { reserves, youExtra, leaderExtra } = props;
  const view = usePicksPanel(props);

  return (
    <>
      <PicksCard {...view.card} />
      {youExtra}
      {view.isLeadingShown && (
        <>
          <h3 className='m-0 flex items-center gap-2 border-t border-rule pt-[22px] text-[15px] leading-[1.6] font-bold text-fg'>
            <Icon name='crown' tone='brass' />
            {COPY.leading}
          </h3>
          {leaderExtra}
          {view.isLeaderCardShown && (
            <PicksLeaderCard
              pickedCount={reserves.playersWithPicks}
              playersTotal={view.playersTotal}
              locked={reserves.locked}
              started={reserves.started}
              onRemind={view.onRemind}
              onLock={view.onLock}
              onReopen={view.onReopen}
            />
          )}
        </>
      )}
    </>
  );
}

export default PicksPanel;
