// Two teams become one again: says what happens to Team B before it does.
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

import {
  COPY,
  TITLE_ID
} from "@/features/raid/components/JoinTeamsDialog/JoinTeamsDialog.constants";
import { useJoinTeamsDialog } from "@/features/raid/components/JoinTeamsDialog/JoinTeamsDialog.hooks";
import type { IJoinTeamsDialogProps } from "@/features/raid/components/JoinTeamsDialog/JoinTeamsDialog.types";

export function JoinTeamsDialog(props: IJoinTeamsDialogProps) {
  const view = useJoinTeamsDialog(props);

  return (
    <Dialog labelledBy={TITLE_ID} onClose={props.onClose}>
      <h2 id={TITLE_ID}>{COPY.title}</h2>
      <p>{COPY.what}</p>
      <p>{COPY.told}</p>
      <DrawerFoot>
        <Button disabled={view.isPending} onClick={view.onJoin}>
          <Icon name='tick' />
          {COPY.join}
        </Button>
        <Button variant='steel' onClick={props.onClose}>
          <Icon name='close' />
          {COPY.cancel}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export default JoinTeamsDialog;
