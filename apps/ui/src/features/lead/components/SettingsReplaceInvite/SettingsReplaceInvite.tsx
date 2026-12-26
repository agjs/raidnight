// Replacing the invite link stops the current one at once, so the drawer says so before it does.
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Cluster } from "@/components/ui/Toolbar/index";

import {
  COPY,
  TITLE_ID
} from "@/features/lead/components/SettingsReplaceInvite/SettingsReplaceInvite.constants";
import { useSettingsReplaceInvite } from "@/features/lead/components/SettingsReplaceInvite/SettingsReplaceInvite.hooks";
import type {
  ISettingsExpiryOptionsProps,
  ISettingsReplaceInviteProps,
  ISettingsReplaceInviteViewProps
} from "@/features/lead/components/SettingsReplaceInvite/SettingsReplaceInvite.types";

function SettingsExpiryOptions({ options }: ISettingsExpiryOptionsProps) {
  return options.map((option) => (
    <Button
      key={option.value}
      variant={option.selected ? "primary" : "steel"}
      size='small'
      aria-pressed={option.selected}
      onClick={option.onSelect}
    >
      <Icon name={option.icon} />
      {option.label}
    </Button>
  ));
}

export function SettingsReplaceInviteView({
  view
}: ISettingsReplaceInviteViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{COPY.title}</h2>
      <p>{COPY.body}</p>
      <Cap as='p' lead='always' gap='md' tone='soft'>
        {COPY.expires}
      </Cap>
      <Cluster>
        <SettingsExpiryOptions options={view.options} />
      </Cluster>
      <DrawerFoot>
        <Button disabled={view.isPending} onClick={view.onReplace}>
          <Icon name='undo' />
          {COPY.replace}
        </Button>
        <Button variant='steel' onClick={view.onKeep}>
          <Icon name='back' />
          {COPY.keep}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function SettingsReplaceInvite(props: ISettingsReplaceInviteProps) {
  const view = useSettingsReplaceInvite(props);

  return <SettingsReplaceInviteView view={view} />;
}

export default SettingsReplaceInvite;
