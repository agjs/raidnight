/*
 * A leader takes a player out of the raid: names the player and the raid, takes an optional reason, and says the
 * player is told. Confirm removes them; the reason goes to the player with the news.
 */
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Field, Textarea } from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";
import { Sub } from "@/components/ui/Sub/index";

import {
  COPY,
  REASON_MAX,
  TITLE_ID
} from "@/features/raid/components/RemovePlayerDialog/RemovePlayerDialog.constants";
import { useRemovePlayerDialog } from "@/features/raid/components/RemovePlayerDialog/RemovePlayerDialog.hooks";
import type {
  IRemovePlayerDialogProps,
  IRemovePlayerDialogViewProps
} from "@/features/raid/components/RemovePlayerDialog/RemovePlayerDialog.types";

export function RemovePlayerDialogView({ view }: IRemovePlayerDialogViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{view.title}</h2>
      <Sub place='lead' tone='soft'>
        {view.raidLine}
      </Sub>
      <section className='mb-5 flex-none'>
        <Cap as='h3' gap='md'>
          {COPY.reason}{" "}
          <span className='ml-2 font-bold tracking-[.08em] text-dim'>
            {COPY.reasonNote}
          </span>
        </Cap>
        <Field>
          <Textarea
            aria-label={COPY.reason}
            rows={3}
            value={view.reason}
            maxLength={REASON_MAX}
            placeholder={COPY.reasonPlaceholder}
            onChange={view.onReasonChange}
          />
        </Field>
      </section>
      <p>{COPY.told}</p>
      <DrawerFoot>
        <Button onClick={view.onConfirm}>
          <Icon name='out' />
          {COPY.remove}
        </Button>
        <Button variant='steel' onClick={view.onClose}>
          <Icon name='back' />
          {COPY.keep}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function RemovePlayerDialog(props: IRemovePlayerDialogProps) {
  const view = useRemovePlayerDialog(props);

  return <RemovePlayerDialogView view={view} />;
}

export default RemovePlayerDialog;
