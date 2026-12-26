// The invite to the community inside the game, for members: open the link, or copy the code to paste in game.
import { Button, LinkButton } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Card } from "@/components/ui/Card/index";
import { Icon } from "@/components/ui/Icon/index";
import { Cluster } from "@/components/ui/Toolbar/index";

import {
  GAME_INVITE_COPY,
  GAME_INVITE_ICONS
} from "@/features/communities/components/GameInvite/GameInvite.constants";
import { useGameInvite } from "@/features/communities/components/GameInvite/GameInvite.hooks";
import type { IGameInviteProps } from "@/features/communities/components/GameInvite/GameInvite.types";

export function GameInvite({ value }: IGameInviteProps) {
  const view = useGameInvite(value);

  return (
    <>
      <Cap as='h3' gap='md' lead='section'>
        {GAME_INVITE_COPY.heading}
      </Cap>
      <div className='mt-0 mb-[26px] [&_p]:mt-0 [&_p]:mb-2.5 [&_p]:text-[13.5px] [&_p]:leading-[1.5] [&_p]:text-muted'>
        <Card as='div'>
          <p>{GAME_INVITE_COPY.body}</p>
          <b className='mt-0 mb-3 block text-[13.5px] font-semibold [overflow-wrap:anywhere] break-all text-fg'>
            {view.value}
          </b>
          <Cluster>
            {view.isLink && (
              <LinkButton
                size='small'
                href={view.value}
                target='_blank'
                rel='noreferrer'
              >
                <Icon name={GAME_INVITE_ICONS.open} />
                {GAME_INVITE_COPY.openInvite}
              </LinkButton>
            )}
            <Button
              variant={view.copyVariant}
              size='small'
              onClick={view.onCopy}
            >
              <Icon name={GAME_INVITE_ICONS.copy} />
              {GAME_INVITE_COPY.copy}
            </Button>
          </Cluster>
        </Card>
      </div>
    </>
  );
}

export default GameInvite;
