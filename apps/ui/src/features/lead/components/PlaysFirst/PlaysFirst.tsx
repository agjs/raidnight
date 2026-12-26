/*
 * The drawer a leader uses when a raid is over-full: one choice of how the line-up is decided. Picking one
 * rebuilds the line-up at once.
 */
import { cn } from "@/lib/classnames/cn";

import { Dialog, DrawerHead } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row, RowName, RowText } from "@/components/ui/Row/index";
import { Sub } from "@/components/ui/Sub/index";

import { COPY } from "@/features/lead/components/PlaysFirst/PlaysFirst.constants";
import { usePlaysFirst } from "@/features/lead/components/PlaysFirst/PlaysFirst.hooks";
import type { IPlaysFirstProps } from "@/features/lead/components/PlaysFirst/PlaysFirst.types";

// .tp-row: a choice in the list; .tp-mark is its tick circle
const TP_MARK =
  "flex-none grid place-items-center w-[22px] h-[22px] border-[1.5px] border-rule-strong rounded-full [&_.ico]:size-3";

export function PlaysFirst(props: IPlaysFirstProps) {
  const { rows, isSaving } = usePlaysFirst(props);

  const choices = rows.map((row) => (
    <Row
      key={row.id}
      variant='choice'
      role='radio'
      aria-checked={row.isChosen}
      disabled={isSaving}
      onClick={row.handlePick}
    >
      <span
        className={cn(
          TP_MARK,
          row.isChosen && "border-brass bg-brass text-ink"
        )}
      >
        {row.isChosen && <Icon name='tick' />}
      </span>
      <RowText>
        <RowName size='lg'>{row.name}</RowName>
        <small className='block text-[13px] text-muted'>{row.about}</small>
      </RowText>
    </Row>
  ));

  return (
    <Dialog labelledBy='first-title' onClose={props.onClose}>
      <DrawerHead>
        <div>
          <h2 id='first-title'>{COPY.title}</h2>
          <Sub place='under'>{COPY.lead}</Sub>
        </div>
      </DrawerHead>
      <section className='mb-6'>
        <div className='grid' role='radiogroup' aria-label={COPY.choiceLabel}>
          {choices}
        </div>
      </section>
    </Dialog>
  );
}

export default PlaysFirst;
