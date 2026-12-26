/* A leader proposes selling one item of the raid for a price. The raid then votes on it. */
import { ItemName } from "@/components/core/ItemName/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Field, Input } from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/SaleDialog/SaleDialog.constants";
import { useSaleDialog } from "@/features/raid/components/SaleDialog/SaleDialog.hooks";
import type { ISaleDialogProps } from "@/features/raid/components/SaleDialog/SaleDialog.types";

export function SaleDialog(props: ISaleDialogProps) {
  const { item, bossName, onClose } = props;
  const view = useSaleDialog(props);

  return (
    <Dialog labelledBy='sale-title' onClose={onClose}>
      <header className='mb-[22px] flex flex-none items-center gap-4 pr-10'>
        <span className='inline-flex size-[38px] flex-none items-center justify-center rounded-full bg-brass text-ink'>
          <Icon name='star' size={18} />
        </span>
        <div>
          <h2
            id='sale-title'
            className='my-0 p-0 text-[24px] leading-[1.1] tracking-[-.03em]'
          >
            {COPY.title}
          </h2>
          <p className='mt-1 mb-0 max-w-[640px] text-[14px] leading-[1.6] text-muted'>
            <ItemName item={item} bossName={bossName} />
            {COPY.separator}
            {bossName}
          </p>
        </div>
      </header>
      <section className='mb-6 flex-none'>
        <Cap as='h3' gap='md'>
          {COPY.price}
          <span className='ml-2 font-bold tracking-[.08em] text-dim'>
            {COPY.priceNote}
          </span>
        </Cap>
        <Field>
          <Input
            aria-label={COPY.priceLabel}
            type='number'
            min={1}
            step={1}
            inputMode='numeric'
            placeholder={COPY.pricePlaceholder}
            value={view.price}
            onChange={view.handlePriceChange}
          />
        </Field>
      </section>
      <section className='mb-6 flex-none'>
        <Cap as='h3' gap='md'>
          {COPY.why}{" "}
          <span className='ml-2 font-bold tracking-[.08em] text-dim'>
            {COPY.whyNote}
          </span>
        </Cap>
        <Field>
          <Input
            aria-label={COPY.why}
            maxLength={120}
            placeholder={COPY.whyPlaceholder}
            value={view.note}
            onChange={view.handleNoteChange}
          />
        </Field>
      </section>
      <div className='mb-2 flex flex-none items-start gap-2.5 rounded-[10px] bg-card px-3.5 py-3 text-[13.5px] leading-[1.45] text-muted'>
        <span className='mt-0.5 flex flex-none'>
          <Icon name='bell' tone='brass' />
        </span>
        <span className='block'>
          <b className='mb-0.5 block text-fg'>{COPY.stepsTitle}</b>
          {COPY.stepsStart}
          {view.freedText}
          {COPY.stepsEnd}
        </span>
      </div>
      {view.errorMessage !== null && (
        <p className='mx-auto mt-0 mb-[18px] max-w-[640px] text-center'>
          {view.errorMessage}
        </p>
      )}
      <DrawerFoot>
        <Button disabled={view.isSubmitDisabled} onClick={view.handleSubmit}>
          <Icon name='tick' />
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

export default SaleDialog;
