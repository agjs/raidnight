import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

import {
  COPY,
  TITLE_ID
} from "@/features/you/components/LeaveCommunity/LeaveCommunity.constants";
import { useLeaveCommunity } from "@/features/you/components/LeaveCommunity/LeaveCommunity.hooks";
import type {
  ILeaveCommunityProps,
  ILeaveCommunityView
} from "@/features/you/components/LeaveCommunity/LeaveCommunity.types";

export function LeaveCommunityView({ view }: { view: ILeaveCommunityView }) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{view.title}</h2>
      <p>{COPY.taken}</p>
      <p className='text-fg-soft'>{COPY.keepsCharacter}</p>
      <DrawerFoot>
        <Button disabled={view.isPending} onClick={view.onLeave}>
          <Icon name='out' />
          {COPY.leaveButton}
        </Button>
        <Button variant='steel' onClick={view.onClose}>
          <Icon name='back' />
          {COPY.stay}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function LeaveCommunity(props: ILeaveCommunityProps) {
  const view = useLeaveCommunity(props);

  return <LeaveCommunityView view={view} />;
}

export default LeaveCommunity;
