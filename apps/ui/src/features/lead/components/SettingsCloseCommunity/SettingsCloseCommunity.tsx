// Closing a community is final here: the drawer says so and asks for a second, explicit confirm.
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

import {
  COPY,
  TITLE_ID
} from "@/features/lead/components/SettingsCloseCommunity/SettingsCloseCommunity.constants";
import { useSettingsCloseCommunity } from "@/features/lead/components/SettingsCloseCommunity/SettingsCloseCommunity.hooks";
import type {
  ISettingsCloseCommunityProps,
  ISettingsCloseCommunityViewProps
} from "@/features/lead/components/SettingsCloseCommunity/SettingsCloseCommunity.types";

export function SettingsCloseCommunityView({
  view
}: ISettingsCloseCommunityViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{view.title}</h2>
      <p>{COPY.leaves}</p>
      <p className='text-dim'>{COPY.cannotUndo}</p>
      <DrawerFoot>
        <Button disabled={view.isPending} onClick={view.onConfirm}>
          <Icon name='close' />
          {COPY.close}
        </Button>
        <Button variant='steel' onClick={view.onKeep}>
          <Icon name='back' />
          {COPY.keep}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function SettingsCloseCommunity(props: ISettingsCloseCommunityProps) {
  const view = useSettingsCloseCommunity(props);

  return <SettingsCloseCommunityView view={view} />;
}

export default SettingsCloseCommunity;
