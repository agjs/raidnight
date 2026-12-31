/*
 * What the players did in the fights shown: one table for those who dealt damage and one for those who healed,
 * side by side on a wide screen. The order is by amount and nothing more: no marks for good or bad.
 */
import { Cap } from "@/components/ui/Cap/index";

import { COPY } from "@/features/raid/components/RecordNumbers/RecordNumbers.constants";
import { useRecordNumbers } from "@/features/raid/components/RecordNumbers/RecordNumbers.hooks";
import type { IRecordNumbersProps } from "@/features/raid/components/RecordNumbers/RecordNumbers.types";
import { RecordTable } from "@/features/raid/components/RecordTable/index";

export function RecordNumbers(props: IRecordNumbersProps) {
  const view = useRecordNumbers(props);
  const notes = view.notes.map((note) => (
    <p key={note} className='m-0'>
      {note}
    </p>
  ));

  return (
    <section aria-labelledby='record-numbers-title'>
      <Cap as='h3' gap='sm' id='record-numbers-title'>
        {COPY.title}
      </Cap>
      {view.missing === null ? (
        <>
          <div className='grid grid-cols-1 items-start gap-x-10 gap-y-7 min-[1180px]:grid-cols-2'>
            <RecordTable
              amountLabel={COPY.damage}
              rateLabel={COPY.dps}
              rows={view.damage}
              showDeaths={view.showDeaths}
            />
            <RecordTable
              amountLabel={COPY.healing}
              rateLabel={COPY.hps}
              rows={view.healing}
              showDeaths={view.showDeaths}
            />
          </div>
          <div className='mt-3 text-[12.5px] leading-[1.55] text-dim'>
            {notes}
          </div>
        </>
      ) : (
        <p className='m-0 text-[14.5px] text-muted'>{view.missing}</p>
      )}
    </section>
  );
}

export default RecordNumbers;
