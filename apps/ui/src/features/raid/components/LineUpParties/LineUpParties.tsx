import { Cap } from "@/components/ui/Cap/index";

import { DropZone } from "@/features/raid/components/DropZone/index";
import { COPY } from "@/features/raid/components/LineUpParties/LineUpParties.constants";
import { useLineUpParties } from "@/features/raid/components/LineUpParties/LineUpParties.hooks";
import type { ILineUpPartiesProps } from "@/features/raid/components/LineUpParties/LineUpParties.types";
import { LineUpSlot } from "@/features/raid/components/LineUpSlot/index";
import { PartyBuffs } from "@/features/raid/components/PartyBuffs/index";

export function LineUpParties(props: ILineUpPartiesProps) {
  const { edit, onProfile } = props;
  const parties = useLineUpParties(props);
  const zones = parties.map((party) => {
    const slots = party.members.map(({ player, role, note }) => (
      <LineUpSlot
        key={player.id}
        onProfile={onProfile}
        edit={edit}
        player={player}
        role={role}
        note={note}
        party={party.slot}
      />
    ));

    return (
      <DropZone
        className='[&_.uf]:mb-[5px]'
        key={party.number}
        edit={edit}
        target={party.target}
        zoneKey={party.zoneKey}
      >
        <Cap as='h3' gap='md'>
          {COPY.group}
          {party.number}
        </Cap>
        {slots}
        <PartyBuffs
          effects={party.effects}
          members={party.memberIds}
          players={props.players}
        />
      </DropZone>
    );
  });

  return (
    <div className='mb-[18px] grid grid-cols-2 gap-x-5 gap-y-6 max-[700px]:grid-cols-[1fr_1fr] [.raid-s40_&]:grid-cols-4 max-[1100px]:[.raid-s40_&]:grid-cols-2 max-[700px]:[.raid-s40_&]:grid-cols-[1fr_1fr]'>
      {zones}
    </div>
  );
}

export default LineUpParties;
