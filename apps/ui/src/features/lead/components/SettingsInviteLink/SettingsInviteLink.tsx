// The invite link a player opens to join (admins only): copy it, or replace it with a new one.
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Card } from "@/components/ui/Card/index";
import { Icon } from "@/components/ui/Icon/index";
import {
  SetHint,
  SetName,
  SetRow,
  SetText
} from "@/components/ui/SetRow/index";
import { Cluster } from "@/components/ui/Toolbar/index";

import { COPY } from "@/features/lead/components/SettingsInviteLink/SettingsInviteLink.constants";
import { useSettingsInviteLink } from "@/features/lead/components/SettingsInviteLink/SettingsInviteLink.hooks";
import type { ISettingsInviteLinkViewProps } from "@/features/lead/components/SettingsInviteLink/SettingsInviteLink.types";
import { SettingsReplaceInvite } from "@/features/lead/components/SettingsReplaceInvite/index";

export function SettingsInviteLinkView({ view }: ISettingsInviteLinkViewProps) {
  if (view === undefined) {
    return null;
  }

  return (
    <Card gap='md'>
      <Cap as='h3' gap='md'>
        {COPY.title}
      </Cap>
      <SetRow first>
        <SetText>
          <SetName>{view.url}</SetName>
          <SetHint>{COPY.joinNote}</SetHint>
          <SetHint>{view.expiryText}</SetHint>
        </SetText>
        <Cluster>
          <Button variant='quiet' size='small' onClick={view.onOpenReplace}>
            <Icon name='undo' />
            {COPY.replace}
          </Button>
          <Button variant='steel' size='small' onClick={view.onCopy}>
            <Icon name='copy' />
            {COPY.copy}
          </Button>
        </Cluster>
      </SetRow>
      {view.replaceDialog !== undefined && (
        <SettingsReplaceInvite view={view.replaceDialog} />
      )}
    </Card>
  );
}

export function SettingsInviteLink() {
  const view = useSettingsInviteLink();

  return <SettingsInviteLinkView view={view} />;
}

export default SettingsInviteLink;
