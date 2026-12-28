/*
 * End a raid: says what ending does before anything happens, because it cannot be undone. The raid page and the
 * Organize page both open this drawer, so ending a raid is the same two steps wherever it starts.
 */
import {
  COPY,
  TITLE_ID
} from "@/components/core/EndRaidDialog/EndRaidDialog.constants";
import { useEndRaidDialog } from "@/components/core/EndRaidDialog/EndRaidDialog.hooks";
import type {
  IEndRaidDialogProps,
  IEndRaidDialogViewProps
} from "@/components/core/EndRaidDialog/EndRaidDialog.types";
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

export function EndRaidDialogView({ view }: IEndRaidDialogViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{view.title}</h2>
      <p>{COPY.over}</p>
      <p>{COPY.final}</p>
      <DrawerFoot>
        <Button disabled={view.isConfirmDisabled} onClick={view.onConfirm}>
          <Icon name='tick' />
          {COPY.endRaid}
        </Button>
        <Button variant='steel' onClick={view.onClose}>
          <Icon name='back' />
          {COPY.notYet}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function EndRaidDialog(props: IEndRaidDialogProps) {
  const view = useEndRaidDialog(props);

  return <EndRaidDialogView view={view} />;
}

export default EndRaidDialog;
