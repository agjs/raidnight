// Cancel a raid: says how many players are told before anything happens. Confirm sends the cancellation.
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Sub } from "@/components/ui/Sub/index";

import {
  COPY,
  TITLE_ID
} from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.constants";
import { useCancelRaidDialog } from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.hooks";
import type {
  ICancelRaidDialogProps,
  ICancelRaidDialogViewProps
} from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.types";

export function CancelRaidDialogView({ view }: ICancelRaidDialogViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{view.title}</h2>
      <Sub place='lead' tone='soft'>
        {view.dateLine}
      </Sub>
      <p>{view.tellLine}</p>
      <p>{COPY.leavesCalendar}</p>
      <DrawerFoot>
        <Button disabled={view.isConfirmDisabled} onClick={view.onConfirm}>
          <Icon name='close' />
          {COPY.cancelRaid}
        </Button>
        <Button variant='steel' onClick={view.onClose}>
          <Icon name='back' />
          {COPY.keepRaid}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function CancelRaidDialog(props: ICancelRaidDialogProps) {
  const view = useCancelRaidDialog(props);

  return <CancelRaidDialogView view={view} />;
}

export default CancelRaidDialog;
