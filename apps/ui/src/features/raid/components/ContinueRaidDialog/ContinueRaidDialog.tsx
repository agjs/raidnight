/*
 * A raid that is not finished goes on another night: which bosses are already down, and when. The evenings are
 * counted for the players who were here. Planning it asks them on Discord and opens the next night's page.
 */
import { TimePick } from "@/components/core/TimePick/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Chip } from "@/components/ui/Seg/index";

import {
  COPY,
  TITLE_ID
} from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog.constants";
import { useContinueRaidDialog } from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog.hooks";
import type {
  IContinueRaidDialogProps,
  IContinueRaidDialogViewProps
} from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog.types";

export function ContinueRaidDialogView({ view }: IContinueRaidDialogViewProps) {
  const chips = view.bosses.map((boss) => (
    <Chip
      key={boss.position}
      on={boss.isDown}
      aria-pressed={boss.isDown}
      onClick={boss.onToggle}
    >
      {boss.name}
    </Chip>
  ));

  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{view.title}</h2>
      {view.reset !== null && <p>{view.reset}</p>}
      <section className='mb-6'>
        <Cap as='h3' gap='md'>
          {COPY.bossSection}
        </Cap>
        <div
          className='flex flex-wrap gap-1.5'
          role='group'
          aria-label={COPY.bossGroup}
        >
          {chips}
        </div>
      </section>
      {view.time !== null && (
        <section className='mb-6'>
          <Cap as='h3' gap='md'>
            {COPY.whenSection}
          </Cap>
          <TimePick
            options={view.time.options}
            value={view.time.value}
            onChange={view.time.onChange}
          />
        </section>
      )}
      <p>{COPY.asked}</p>
      {view.isEndNoteShown && <p>{COPY.ends}</p>}
      {view.problem !== null && (
        <p className='text-warn' role='status'>
          {view.problem}
        </p>
      )}
      <DrawerFoot>
        <Button disabled={view.isSubmitDisabled} onClick={view.onSubmit}>
          <Icon name='tick' />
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

export function ContinueRaidDialog(props: IContinueRaidDialogProps) {
  const view = useContinueRaidDialog(props);

  return <ContinueRaidDialogView view={view} />;
}

export default ContinueRaidDialog;
