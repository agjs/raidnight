import {
  COPY_INVITE_DEFAULTS,
  COPY_RAID_LINK
} from "@/components/core/CopyInvite/CopyInvite.constants";
import { CopyInviteButton } from "@/components/core/CopyInvite/index";
import { Button, LinkButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/RaidTools/RaidTools.constants";
import { useRaidTools } from "@/features/raid/components/RaidTools/RaidTools.hooks";
import type { IRaidToolsProps } from "@/features/raid/components/RaidTools/RaidTools.types";

export function RaidTools(props: IRaidToolsProps) {
  const { organizePath } = useRaidTools(props);

  return (
    <div className='flex flex-wrap gap-2 pb-2'>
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
      {props.canOrganize && (
        <LinkButton variant='steel' size='small' to={organizePath}>
          <Icon name='lead' />
          {COPY.organize}
        </LinkButton>
      )}
      {props.onGear !== null && (
        <Button variant='steel' size='small' onClick={props.onGear}>
          <Icon name='layers' />
          {COPY.gear}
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
