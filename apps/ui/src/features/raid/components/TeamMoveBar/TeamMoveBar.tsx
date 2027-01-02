// A pressed player is in the leader's hand: where they can go, at the bottom of the screen within reach of a thumb.
import { Button } from "@/components/ui/Button/index";

import { COPY } from "@/features/raid/components/TeamMoveBar/TeamMoveBar.constants";
import { useTeamMoveBar } from "@/features/raid/components/TeamMoveBar/TeamMoveBar.hooks";
import type { ITeamMoveBarProps } from "@/features/raid/components/TeamMoveBar/TeamMoveBar.types";

export function TeamMoveBar(props: ITeamMoveBarProps) {
  const { player, onClose } = props;
  const choices = useTeamMoveBar(props);
  const buttons = choices.map((choice) => (
    <Button
      key={choice.label}
      size='small'
      variant={choice.variant}
      onClick={choice.onSelect}
    >
      {choice.label}
    </Button>
  ));

  return (
    <div
      className='sticky bottom-4 z-20 mt-5 flex flex-wrap items-center gap-2 rounded-[14px] border border-rule bg-card-raised px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,.55)] max-[760px]:bottom-[84px]'
      role='group'
      aria-label={`${COPY.label}${player.name}`}
    >
      <span className='mr-1 text-[14px] text-dim'>
        <b className='text-fg'>
          {COPY.label}
          {player.name}
        </b>{" "}
        {COPY.hint}
      </span>
      {buttons}
      <Button size='small' variant='quiet' onClick={onClose}>
        {COPY.cancel}
      </Button>
    </div>
  );
}

export default TeamMoveBar;
