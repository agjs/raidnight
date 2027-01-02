/*
 * A raid with more players than places becomes two teams: how the players are shared out, when Team B raids, who
 * leads it, and whether its missing players are asked for. It opens the two teams side by side.
 */
import type { ReactNode } from "react";

import { TimePick } from "@/components/core/TimePick/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Chip } from "@/components/ui/Seg/index";
import {
  SetHint,
  SetName,
  SetRow,
  SetText
} from "@/components/ui/SetRow/index";
import { Switch } from "@/components/ui/Switch/index";

import {
  COPY,
  TITLE_ID
} from "@/features/raid/components/SplitRaidDialog/SplitRaidDialog.constants";
import { useSplitRaidDialog } from "@/features/raid/components/SplitRaidDialog/SplitRaidDialog.hooks";
import type {
  ISplitChip,
  ISplitRaidDialogProps,
  ISplitRaidDialogViewProps
} from "@/features/raid/components/SplitRaidDialog/SplitRaidDialog.types";

function ChoiceSection({
  title,
  chips,
  hint,
  children
}: {
  title: string;
  chips: ISplitChip[];
  hint?: string;
  children?: ReactNode;
}) {
  const buttons = chips.map((chip) => (
    <Chip
      key={chip.key}
      on={chip.isOn}
      aria-pressed={chip.isOn}
      onClick={chip.onSelect}
    >
      {chip.label}
    </Chip>
  ));

  return (
    <section className='mb-6'>
      <Cap as='h3' gap='md'>
        {title}
      </Cap>
      <div className='flex flex-wrap gap-1.5' role='group' aria-label={title}>
        {buttons}
      </div>
      {hint !== undefined && (
        <p className='mt-2 mb-0 text-[13.5px] text-dim'>{hint}</p>
      )}
      {children}
    </section>
  );
}

export function SplitRaidDialogView({ view }: ISplitRaidDialogViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{COPY.title}</h2>
      {view.count !== null && <p>{view.count}</p>}
      <ChoiceSection title={COPY.who} chips={view.modes} hint={view.modeHint} />
      <ChoiceSection title={COPY.when} chips={view.times} hint={view.timeHint}>
        {view.time !== null && (
          <div className='mt-3'>
            <TimePick
              options={view.time.options}
              value={view.time.value}
              onChange={view.time.onChange}
            />
          </div>
        )}
      </ChoiceSection>
      <ChoiceSection title={COPY.leads} chips={view.leaders} />
      {view.ask !== null && (
        <SetRow>
          <SetText>
            <SetName>{COPY.ask}</SetName>
            <SetHint>{COPY.askHint}</SetHint>
          </SetText>
          <Switch
            on={view.ask.isOn}
            role='switch'
            aria-checked={view.ask.isOn}
            aria-label={COPY.ask}
            onClick={view.ask.onToggle}
          >
            <i />
          </Switch>
        </SetRow>
      )}
      <p className='mt-4 text-[13.5px] text-dim'>{COPY.after}</p>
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

export function SplitRaidDialog(props: ISplitRaidDialogProps) {
  const view = useSplitRaidDialog(props);

  return <SplitRaidDialogView view={view} />;
}

export default SplitRaidDialog;
