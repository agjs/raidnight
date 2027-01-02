// One team: when it raids and who leads it, and its players by role with the places still open.
import { whenText } from "@/components/core/TimePick/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/TeamCard/TeamCard.constants";
import { useTeamCard } from "@/features/raid/components/TeamCard/TeamCard.hooks";
import type { ITeamCardProps } from "@/features/raid/components/TeamCard/TeamCard.types";
import { TeamGroup } from "@/features/raid/components/TeamGroup/index";

export function TeamCard(props: ITeamCardProps) {
  const { team, edit } = props;
  const view = useTeamCard(props);
  const rows = view.rows.map((row) => (
    <TeamGroup
      key={row.group}
      spot={team.letter}
      group={row.group}
      label={row.label}
      players={row.players}
      open={row.open}
      edit={edit}
      note={null}
    />
  ));

  return (
    <section className='min-w-0 rounded-[14px] border border-hairline bg-card px-4 py-4'>
      <div className='mb-3 flex items-start justify-between gap-3'>
        <div className='min-w-0'>
          <h3 className='m-0 text-[19px] text-fg'>
            {COPY.team}
            {team.letter}
            <span className='ml-2 text-[14px] font-semibold text-dim'>
              {team.players.length}
              {COPY.of}
              {team.size}
            </span>
          </h3>
          <p className='m-0 text-[13px] text-dim'>
            {whenText(team.startsAt)}
            {COPY.separator}
            {COPY.ledBy}
            {team.leader}
          </p>
        </div>
        {view.onAdd !== null && (
          <div className='flex-none'>
            <Button variant='steel' size='small' onClick={view.onAdd}>
              <Icon name='add' />
              {COPY.add}
            </Button>
          </div>
        )}
      </div>
      {view.over > 0 && (
        <p className='mt-0 mb-3 text-[13px] text-warn' role='status'>
          {view.over}
          {COPY.over}
        </p>
      )}
      {rows}
    </section>
  );
}

export default TeamCard;
