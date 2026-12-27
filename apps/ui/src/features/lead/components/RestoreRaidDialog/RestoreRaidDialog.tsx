/*
 * Restore a cancelled raid from a drawer that says what comes back: the raid, one notice to those who were told,
 * and the soft reserves and holds its cancel kept.
 */
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

import {
  COPY,
  TITLE_ID
} from "@/features/lead/components/RestoreRaidDialog/RestoreRaidDialog.constants";
import { useRestoreRaidDialog } from "@/features/lead/components/RestoreRaidDialog/RestoreRaidDialog.hooks";
import type {
  IRestoreRaidDialogProps,
  IRestoreRaidDialogViewProps
} from "@/features/lead/components/RestoreRaidDialog/RestoreRaidDialog.types";

export function RestoreRaidDialogView({ view }: IRestoreRaidDialogViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{view.title}</h2>
      <p>{COPY.goesBack}</p>
      <p className='text-dim'>{COPY.comesBack}</p>
      <DrawerFoot>
        <Button disabled={view.isPending} onClick={view.onRestore}>
          <Icon name='undo' />
          {COPY.restoreRaid}
        </Button>
        <Button variant='steel' onClick={view.onClose}>
          <Icon name='back' />
          {COPY.keepCancelled}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function RestoreRaidDialog(props: IRestoreRaidDialogProps) {
  const view = useRestoreRaidDialog(props);

  return <RestoreRaidDialogView view={view} />;
}

export default RestoreRaidDialog;
