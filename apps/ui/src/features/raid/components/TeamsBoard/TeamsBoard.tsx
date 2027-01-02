/*
 * Both teams of a raid side by side. Everyone reads it; a leader arranges it: any player into either team, in any
 * role, in the place of another, or beside both. It works by dragging, and by pressing a player and then the place,
 * which is how it goes on a phone.
 */
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { SectionTitle } from "@/components/ui/SectionTitle/index";
import { Toolbar, ToolbarTools } from "@/components/ui/Toolbar/index";

import { JoinTeamsDialog } from "@/features/raid/components/JoinTeamsDialog/index";
import { TeamCard } from "@/features/raid/components/TeamCard/index";
import { TeamGroup } from "@/features/raid/components/TeamGroup/index";
import { TeamMoveBar } from "@/features/raid/components/TeamMoveBar/index";
import { TeamPickDialog } from "@/features/raid/components/TeamPickDialog/index";
import { COPY } from "@/features/raid/components/TeamsBoard/TeamsBoard.constants";
import { useTeamsBoard } from "@/features/raid/components/TeamsBoard/TeamsBoard.hooks";
import type { ITeamsBoardProps } from "@/features/raid/components/TeamsBoard/TeamsBoard.types";

export function TeamsBoard({ raidId }: ITeamsBoardProps) {
  const view = useTeamsBoard(raidId);

  if (view === null) {
    return null;
  }

  const cards = view.teams.map((team) => (
    <TeamCard key={team.letter} team={team} edit={view.edit} />
  ));

  return (
    <section>
      <Toolbar>
        <SectionTitle>{COPY.title}</SectionTitle>
        {view.edit !== null && (
          <ToolbarTools>
            <Button variant='steel' size='small' onClick={view.onOpenJoin}>
              <Icon name='layers' />
              {COPY.join}
            </Button>
          </ToolbarTools>
        )}
      </Toolbar>
      {view.edit !== null && (
        <p className='mt-0 mb-4 text-[14px] text-dim'>{COPY.hint}</p>
      )}
      {view.isAsideShown && (
        <div className='mb-5 rounded-[12px] border border-dashed border-rule px-4 py-3'>
          <TeamGroup
            spot='aside'
            group={null}
            label={COPY.aside}
            players={view.aside}
            open={0}
            edit={view.edit}
            note={view.aside.length === 0 ? COPY.asideEmpty : null}
          />
        </div>
      )}
      <div className='grid gap-5 min-[1000px]:grid-cols-2'>{cards}</div>
      {view.heldPlayer !== null && (
        <TeamMoveBar
          player={view.heldPlayer.player}
          spot={view.heldPlayer.spot}
          onPut={view.heldPlayer.onPut}
          onClose={view.onLetGo}
        />
      )}
      {view.picking !== null && (
        <TeamPickDialog
          place={view.picking}
          teams={view.teams}
          aside={view.aside}
          onPick={view.onPicked}
          onClose={view.onClosePick}
        />
      )}
      {view.isJoinOpen && (
        <JoinTeamsDialog raidId={raidId} onClose={view.onCloseJoin} />
      )}
    </section>
  );
}

export default TeamsBoard;
