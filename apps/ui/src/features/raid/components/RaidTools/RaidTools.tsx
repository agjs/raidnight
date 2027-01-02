import {
  COPY_INVITE_DEFAULTS,
  COPY_RAID_LINK
} from "@/components/core/CopyInvite/CopyInvite.constants";
import { CopyInviteButton } from "@/components/core/CopyInvite/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/RaidTools/RaidTools.constants";
import { useRaidToolsLabel } from "@/features/raid/components/RaidTools/RaidTools.hooks";
import type { IRaidToolsProps } from "@/features/raid/components/RaidTools/RaidTools.types";

export function RaidTools(props: IRaidToolsProps) {
  const label = useRaidToolsLabel();

  return (
    <div className='flex flex-wrap gap-2 pb-2' role='group' aria-label={label}>
      {props.onOpenAddon !== null && (
        <Button variant='steel' size='small' onClick={props.onOpenAddon}>
          <Icon name='copy' />
          {COPY.addon}
        </Button>
      )}
      {props.onCopyLink !== null && (
        <CopyInviteButton
          variant={COPY_INVITE_DEFAULTS.variant}
          label={COPY_RAID_LINK.label}
          onCopy={props.onCopyLink}
        />
      )}
      {props.onCall !== null && (
        <Button variant='steel' size='small' onClick={props.onCall}>
          <Icon name='bell' />
          {COPY.call}
        </Button>
      )}
      {props.onSplit !== null && (
        <Button variant='steel' size='small' onClick={props.onSplit}>
          <Icon name='users' />
          {COPY.split}
        </Button>
      )}
      {props.onRun !== null && (
        <Button size='small' onClick={props.onRun}>
          <Icon name='lead' />
          {COPY.run}
        </Button>
      )}
      {props.onContinue !== null && (
        <Button variant='steel' size='small' onClick={props.onContinue}>
          <Icon name='calendar' />
          {COPY.continue}
        </Button>
      )}
      {props.onEnd !== null && (
        <Button variant='steel' size='small' onClick={props.onEnd}>
          <Icon name='tick' />
          {COPY.end}
        </Button>
      )}
    </div>
  );
}

export default RaidTools;
