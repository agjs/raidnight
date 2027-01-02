// The players of one role in a team, or those beside both teams, and the places still open. A dragged player is dropped in.
import { Cap } from "@/components/ui/Cap/index";
import { OpenFrame } from "@/components/ui/Frame/index";

import {
  COPY,
  OPEN_ROLE
} from "@/features/raid/components/TeamGroup/TeamGroup.constants";
import { useTeamGroup } from "@/features/raid/components/TeamGroup/TeamGroup.hooks";
import type { ITeamGroupProps } from "@/features/raid/components/TeamGroup/TeamGroup.types";
import { TeamPlayerFrame } from "@/features/raid/components/TeamPlayerFrame/index";

export function TeamGroup(props: ITeamGroupProps) {
  const { group, label, players, edit } = props;
  const view = useTeamGroup(props);
  const frames = players.map((player) => (
    <TeamPlayerFrame key={player.id} player={player} edit={edit} />
  ));
  const places = view.openKeys.map((key) => (
    <OpenFrame
      key={key}
      role={group === null ? undefined : OPEN_ROLE[group]}
      label={COPY.open}
      onPick={view.onFill}
      pickLabel={`${COPY.fill}${label.toLowerCase()}`}
    />
  ));

  return (
    <div
      className={view.className}
      onDragOver={view.onDragOver}
      onDrop={view.onDrop}
    >
      <Cap as='h3' gap='md'>
        {label} · {players.length}
      </Cap>
      {props.note !== null && (
        <p className='m-0 text-[13.5px] text-dim'>{props.note}</p>
      )}
      <div className={view.gridClass}>
        {frames}
        {places}
      </div>
    </div>
  );
}

export default TeamGroup;
