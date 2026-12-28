/*
 * One role of the line-up: the players who have a place, then the places still open, so the raid's full shape is
 * always on the page and fills in as players say yes.
 */
import { Cap } from "@/components/ui/Cap/index";
import { RoleIcon } from "@/components/ui/Icon/index";

import { DropZone } from "@/features/raid/components/DropZone/index";
import { LineUpSlot } from "@/features/raid/components/LineUpSlot/index";
import { COPY } from "@/features/raid/components/RoleGroup/RoleGroup.constants";
import { useRoleGroup } from "@/features/raid/components/RoleGroup/RoleGroup.hooks";
import type { IRoleGroupProps } from "@/features/raid/components/RoleGroup/RoleGroup.types";

// the frames in two columns, three in a 20-player raid and four in a 40-player one (the line-up marks its size)
const COLS =
  "mb-[18px] grid grid-cols-2 gap-x-2 gap-y-1.5 max-[700px]:grid-cols-[1fr_1fr] [.raid-s20_&]:grid-cols-3 max-[1100px]:[.raid-s20_&]:grid-cols-2 max-[700px]:[.raid-s20_&]:grid-cols-[1fr_1fr] [.raid-s40_&]:grid-cols-4 max-[1100px]:[.raid-s40_&]:grid-cols-2 max-[700px]:[.raid-s40_&]:grid-cols-[1fr_1fr]";

export function RoleGroup(props: IRoleGroupProps) {
  const { group, label, openRole, members, edit, onProfile } = props;
  const { size, openKeys, zoneEdit, canDrag } = useRoleGroup(props);
  const slots = members.map(({ player, role, note }) => (
    <LineUpSlot
      key={player.id}
      onProfile={onProfile}
      drag={canDrag ? "source" : false}
      edit={edit}
      player={player}
      role={role}
      note={note}
    />
  ));
  const openSlots = openKeys.map((key) => (
    <div
      className='flex min-h-10 items-center gap-[9px] rounded-[7px] border border-dashed border-rule-strong pr-2.5 pl-1.5 text-[13.5px] font-medium text-dim opacity-75 [.raid-s40_&]:min-h-[34px]'
      key={key}
    >
      <span className='flex size-[26px] flex-none items-center justify-center rounded-full bg-card-raised text-dim [&>svg]:size-[15px]'>
        <RoleIcon role={openRole} />
      </span>
      <span className='min-w-0 truncate'>{COPY.open}</span>
    </div>
  ));

  return (
    <DropZone
      edit={zoneEdit}
      target={{ kind: "role", group }}
      zoneKey={`role-${group}`}
    >
      <Cap as='h3' gap='md'>
        {label} · {members.length}
        {COPY.of}
        {size}
      </Cap>
      <div className={COLS}>
        {slots}
        {openSlots}
      </div>
    </DropZone>
  );
}

export default RoleGroup;
