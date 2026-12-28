/*
 * Leaders only: the players who are signed up but have no place on any boss, so a leader can bring one in or take
 * one out of the raid from the same menu as everyone else's. Nothing is shown while nobody waits.
 */
import { Cap } from "@/components/ui/Cap/index";

import { LineUpSlot } from "@/features/raid/components/LineUpSlot/index";
import { useStandbyList } from "@/features/raid/components/StandbyList/StandbyList.hooks";
import type { IStandbyListProps } from "@/features/raid/components/StandbyList/StandbyList.types";

// the frames in the same columns as the row of players sitting out, which sits just above
const COLS =
  "mb-[18px] grid grid-cols-2 gap-x-2 gap-y-1.5 max-[700px]:grid-cols-[1fr_1fr] [.raid-s20_&]:grid-cols-3 max-[1100px]:[.raid-s20_&]:grid-cols-2 max-[700px]:[.raid-s20_&]:grid-cols-[1fr_1fr] [.raid-s40_&]:grid-cols-4 max-[1100px]:[.raid-s40_&]:grid-cols-2 max-[700px]:[.raid-s40_&]:grid-cols-[1fr_1fr]";

export function StandbyList(props: IStandbyListProps) {
  const { players, edit, onProfile } = props;
  const { isShown, heading } = useStandbyList(props);

  if (!isShown) {
    return null;
  }

  const slots = players.map((player) => (
    <LineUpSlot
      key={player.id}
      onProfile={onProfile}
      drag={false}
      edit={edit}
      player={player}
      role={player.role}
      out
    />
  ));

  return (
    <div>
      <Cap as='h3' gap='md'>
        {heading}
      </Cap>
      <div className={COLS}>{slots}</div>
    </div>
  );
}

export default StandbyList;
