/*
 * Start a raid in one go: which raid, when, and how long it runs if anyone knows. The best evenings are offered
 * from who is usually free. Starting it tells every player on Discord and opens the raid's own page.
 */
import type { SyntheticEvent } from "react";

import { cn } from "@/lib/classnames/cn";

import { GearStepPick } from "@/components/core/GearStepPick/index";
import {
  COPY,
  TITLE_ID
} from "@/components/core/StartRaidDialog/StartRaidDialog.constants";
import { useStartRaidDialog } from "@/components/core/StartRaidDialog/StartRaidDialog.hooks";
import type {
  IStartRaidDialogProps,
  IStartRaidDialogViewProps,
  IStartRaidLength,
  IStartRaidOption
} from "@/components/core/StartRaidDialog/StartRaidDialog.types";
import { TimePick } from "@/components/core/TimePick/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Chip } from "@/components/ui/Seg/index";
import { Sub } from "@/components/ui/Sub/index";
import { Tile } from "@/components/ui/Tile/index";

const SECTION = "mb-6";
// A line of text in a drawer is the soft foreground colour with open leading, whatever its own class once said.
const NOTE = "leading-[1.6] text-fg-soft";

function RaidOptionList({
  raids,
  onHeroError
}: {
  raids: IStartRaidOption[];
  onHeroError: (event: SyntheticEvent<HTMLImageElement>) => void;
}) {
  return raids.map((raid) => (
    <Tile
      key={raid.key}
      variant='art'
      on={raid.isOn}
      role='radio'
      aria-checked={raid.isOn}
      onClick={raid.onSelect}
    >
      <img src={raid.heroSrc} alt='' onError={onHeroError} />
      <span className='relative'>
        <b className='block text-[17px] font-bold tracking-[-.01em] text-fg [text-shadow:0_1px_14px_rgba(0,0,0,.9)]'>
          {raid.name}
        </b>
        <small className='mt-0.5 block text-[12.5px] text-fg-soft [text-shadow:0_1px_10px_rgba(0,0,0,.9)]'>
          {raid.sizeLine}
        </small>
      </span>
      {raid.isOn && (
        <span className='relative inline-flex items-center gap-1.5 rounded-full bg-brass py-1 pr-[11px] pl-2 text-[12.5px] font-extrabold whitespace-nowrap text-ink'>
          <Icon name='tick' size={13} filled />
          {COPY.going}
        </span>
      )}
    </Tile>
  ));
}

function LengthOptionList({ lengths }: { lengths: IStartRaidLength[] }) {
  return lengths.map((length) => (
    <Chip
      key={length.label}
      on={length.isOn}
      role='radio'
      aria-checked={length.isOn}
      onClick={length.onSelect}
    >
      {length.label}
    </Chip>
  ));
}

export function StartRaidDialogView({ view }: IStartRaidDialogViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <header className='mb-[22px] flex items-center gap-4 pr-10'>
        <div>
          <h2
            id={TITLE_ID}
            className='m-0 p-0 text-[28px] leading-[1.1] tracking-[-.03em]'
          >
            {COPY.heading}
          </h2>
          <Sub place='under'>{COPY.subheading}</Sub>
        </div>
      </header>
      <section className={SECTION}>
        <Cap as='h3' gap='md'>
          {COPY.raidSection}
        </Cap>
        <div
          className='flex flex-col gap-2.5'
          role='radiogroup'
          aria-label={COPY.raidGroup}
        >
          <RaidOptionList raids={view.raids} onHeroError={view.onHeroError} />
        </div>
      </section>
      {view.time !== null && (
        <section className={SECTION}>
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
      <section className={SECTION}>
        <Cap as='h3' gap='md'>
          {COPY.lengthSection}{" "}
          <span className='ml-2 font-bold tracking-[.08em] text-dim'>
            {COPY.optional}
          </span>
        </Cap>
        <div
          className='flex flex-nowrap gap-1.5'
          role='radiogroup'
          aria-label={COPY.lengthGroup}
        >
          <LengthOptionList lengths={view.lengths} />
        </div>
        <p className={cn(NOTE, "mt-2.5 mb-0 text-[13px]")} hidden>
          {view.lengthNote}
        </p>
      </section>
      {view.gear !== null && (
        <section className={SECTION}>
          <Cap as='h3' gap='md'>
            {COPY.gearSection}{" "}
            <span className='ml-2 font-bold tracking-[.08em] text-dim'>
              {COPY.optional}
            </span>
          </Cap>
          <GearStepPick
            steps={view.gear.steps}
            value={view.gear.value}
            onChange={view.gear.onChange}
          />
        </section>
      )}
      {view.isDiscordNoteShown && (
        <p
          className={cn(
            NOTE,
            "mt-1 mb-3.5 flex items-center gap-2 text-[13.5px]"
          )}
        >
          <Icon name='bell' size={16} />
          {COPY.discordNote}
        </p>
      )}
      <div className='sticky -bottom-7 -mx-7 mt-auto -mb-7 flex flex-wrap items-center gap-2 border-t border-hairline bg-panel px-7 pt-4 pb-5'>
        <Button disabled={view.isSubmitDisabled} onClick={view.onSubmit}>
          <Icon name='raid' size={15} />
          {view.submitLabel}
        </Button>
        <Button variant='steel' onClick={view.onClose}>
          <Icon name='close' size={15} />
          {COPY.cancel}
        </Button>
      </div>
    </Dialog>
  );
}

export function StartRaidDialog(props: IStartRaidDialogProps) {
  const view = useStartRaidDialog(props);

  return <StartRaidDialogView view={view} />;
}

export default StartRaidDialog;
