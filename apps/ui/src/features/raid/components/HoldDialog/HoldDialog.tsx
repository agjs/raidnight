/** A leader holds one item of the raid for one player, with an optional reason. Before the raid starts only. */
import { ClassIcon } from "@/components/core/ClassIcon/index";
import { ItemName } from "@/components/core/ItemName/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Field, Input } from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row, RowText } from "@/components/ui/Row/index";
import { Search, SearchInput } from "@/components/ui/Search/index";

import {
  COPY,
  REASON_MAX
} from "@/features/raid/components/HoldDialog/HoldDialog.constants";
import { useHoldDialog } from "@/features/raid/components/HoldDialog/HoldDialog.hooks";
import type { IHoldDialogProps } from "@/features/raid/components/HoldDialog/HoldDialog.types";

export function HoldDialog(props: IHoldDialogProps) {
  const { item, bossName, onClose } = props;
  const view = useHoldDialog(props);

  const optionButtons = view.options.map((option) => (
    <Row
      key={option.id}
      variant='radio'
      on={option.isChosen}
      colour={option.colour}
      onClick={option.onSelect}
    >
      <ClassIcon cls={option.cls} size={32} />
      <RowText>
        <b>{option.name}</b>
        <small>
          {option.cls} · {option.standing}
        </small>
      </RowText>
      {option.isChosen && (
        <span className='inline-flex items-center gap-1.5 rounded-[999px] bg-brass py-1 pr-[11px] pl-2 text-[12.5px] font-extrabold whitespace-nowrap text-ink'>
          <Icon name='tick' size={13} filled />
          {COPY.chosen}
        </span>
      )}
    </Row>
  ));

  return (
    <Dialog labelledBy='hold-title' onClose={onClose}>
      <header className='mb-[22px] flex flex-none items-center gap-4 pr-10'>
        <span className='inline-flex size-[38px] flex-none items-center justify-center rounded-full bg-brass text-ink'>
          <Icon name='lock' size={18} />
        </span>
        <div>
          <h2
            id='hold-title'
            className='my-0 p-0 text-[24px] leading-[1.1] tracking-[-.03em]'
          >
            {COPY.title}
          </h2>
          <p className='mt-1 mb-0 max-w-[640px] text-[14px] leading-[1.6] text-muted'>
            <ItemName item={item} bossName={bossName} /> · {bossName}
          </p>
        </div>
      </header>
      <section className='mb-6 flex-none'>
        <Cap as='h3' gap='md'>
          {COPY.whoGetsIt}{" "}
          {view.isSomeExcluded && (
            <span className='ml-2 font-bold tracking-[.08em] text-dim'>
              {view.usableCount} {COPY.canUseIt}
            </span>
          )}
        </Cap>
        {view.isSearchShown && (
          <div className='mt-1 mb-2.5'>
            <Search>
              <Icon name='search' />
              <SearchInput
                type='search'
                placeholder={COPY.findPlayer}
                aria-label={COPY.findPlayer}
                value={view.query}
                onChange={view.onQueryChange}
              />
            </Search>
          </div>
        )}
        <div
          className='grid max-h-[min(46vh,420px)] gap-1 overflow-y-auto'
          role='radiogroup'
          aria-label={COPY.pickerLabel}
        >
          {optionButtons}
          {view.hasNoMatch && (
            <p className='mt-3 mb-0 max-w-[640px] text-[14px] leading-[1.6] text-fg-soft'>
              {COPY.noMatch}
            </p>
          )}
        </div>
      </section>
      <section className='mb-6 flex-none'>
        <Cap as='h3' gap='md'>
          {COPY.reason}{" "}
          <span className='ml-2 font-bold tracking-[.08em] text-dim'>
            {COPY.reasonNote}
          </span>
        </Cap>
        <Field>
          <Input
            aria-label={COPY.reason}
            value={view.reason}
            maxLength={REASON_MAX}
            placeholder={COPY.reasonPlaceholder}
            onChange={view.onReasonChange}
          />
        </Field>
      </section>
      <p className='mt-3 mb-0 flex max-w-[640px] flex-none items-start gap-2.5 rounded-[10px] bg-card px-3.5 py-3 text-[14px] leading-[1.6] text-fg-soft'>
        <span className='mt-0.5 flex flex-none'>
          <Icon name='bell' tone='brass' />
        </span>
        <span>{view.note}</span>
      </p>
      {view.errorMessage !== null && (
        <p className='mx-auto mt-0 mb-[18px] max-w-[640px] text-center'>
          {view.errorMessage}
        </p>
      )}
      <DrawerFoot>
        <Button disabled={view.isSubmitDisabled} onClick={view.onSubmit}>
          <Icon name='lock' />
          {view.submitLabel}
        </Button>
        <Button variant='steel' onClick={onClose}>
          <Icon name='close' />
          {COPY.cancel}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export default HoldDialog;
