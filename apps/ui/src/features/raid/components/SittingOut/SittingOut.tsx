import { Cap } from "@/components/ui/Cap/index";

import { DropZone } from "@/features/raid/components/DropZone/index";
import { LineUpSlot } from "@/features/raid/components/LineUpSlot/index";
import { COPY } from "@/features/raid/components/SittingOut/SittingOut.constants";
import { useSittingOut } from "@/features/raid/components/SittingOut/SittingOut.hooks";
import type { ISittingOutProps } from "@/features/raid/components/SittingOut/SittingOut.types";

// the frames in two columns, three in a 20-player raid and four in a 40-player one (the line-up marks its size)
const COLS =
  "mb-[18px] grid grid-cols-2 gap-x-2 gap-y-1.5 max-[700px]:grid-cols-[1fr_1fr] [.raid-s20_&]:grid-cols-3 max-[1100px]:[.raid-s20_&]:grid-cols-2 max-[700px]:[.raid-s20_&]:grid-cols-[1fr_1fr] [.raid-s40_&]:grid-cols-4 max-[1100px]:[.raid-s40_&]:grid-cols-2 max-[700px]:[.raid-s40_&]:grid-cols-[1fr_1fr]";

export function SittingOut(props: ISittingOutProps) {
  const { players, isGroupsView, edit, onProfile } = props;
  const { isShown, zoneEdit } = useSittingOut(props);

  if (!isShown) {
    return null;
  }

  const slots = players.map((player) => (
    <LineUpSlot
      key={player.id}
      onProfile={onProfile}
      drag={isGroupsView}
      edit={edit}
      player={player}
      role={player.role}
      out
    />
  ));

  return (
    <DropZone edit={zoneEdit} target={{ kind: "out" }} zoneKey='out'>
      <Cap as='h3' gap='md'>
        {COPY.heading}
        {players.length}
      </Cap>
      <div className={COLS}>
        {slots}
        {players.length === 0 && (
          <p className='col-span-full m-0 rounded-[8px] border border-dashed border-rule p-3 text-center text-[13px] text-dim'>
            {COPY.dropHere}
          </p>
        )}
      </div>
    </DropZone>
  );
}

export default SittingOut;
