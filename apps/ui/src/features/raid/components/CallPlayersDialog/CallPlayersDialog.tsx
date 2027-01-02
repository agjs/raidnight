/*
 * Ask for players: a raid that misses players asks the community for them on Discord. It says first what is missing
 * and how many players would get the message, because a message cannot be taken back.
 */
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

import {
  COPY,
  TITLE_ID
} from "@/features/raid/components/CallPlayersDialog/CallPlayersDialog.constants";
import { useCallPlayersDialog } from "@/features/raid/components/CallPlayersDialog/CallPlayersDialog.hooks";
import type {
  ICallPlayersDialogProps,
  ICallPlayersDialogViewProps
} from "@/features/raid/components/CallPlayersDialog/CallPlayersDialog.types";

export function CallPlayersDialogView({ view }: ICallPlayersDialogViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{COPY.title}</h2>
      {view.missing !== null && <p>{view.missing}</p>}
      {view.who !== null && <p>{view.who}</p>}
      {view.isHowShown && <p>{COPY.how}</p>}
      <DrawerFoot>
        <Button disabled={view.isSubmitDisabled} onClick={view.onSubmit}>
          <Icon name='bell' />
          {view.submitLabel}
        </Button>
        <Button variant='steel' onClick={view.onClose}>
          <Icon name='close' />
          {COPY.cancel}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function CallPlayersDialog(props: ICallPlayersDialogProps) {
  const view = useCallPlayersDialog(props);

  return <CallPlayersDialogView view={view} />;
}

export default CallPlayersDialog;
