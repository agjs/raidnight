/*
 * The bosses of a recorded night in the order they were fought, each with how its fight went. Choosing one shows
 * that boss's numbers and loot; "Whole raid" shows the night's.
 */
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row } from "@/components/ui/Row/index";

import { COPY } from "@/features/raid/components/RecordBosses/RecordBosses.constants";
import { useRecordBosses } from "@/features/raid/components/RecordBosses/RecordBosses.hooks";
import type { IRecordBossesProps } from "@/features/raid/components/RecordBosses/RecordBosses.types";

export function RecordBosses(props: IRecordBossesProps) {
  const items = useRecordBosses(props);
  const rows = items.map((item) => (
    <Row
      key={item.key}
      variant='rail'
      on={item.isOn}
      aria-pressed={item.isOn}
      onClick={item.onSelect}
    >
      <span>
        <b>{item.name}</b>
        {item.note !== null && (
          <small className='block text-[11.5px] font-medium whitespace-nowrap text-dim tabular-nums'>
            {item.note}
          </small>
        )}
      </span>
      <span>{item.ordinal ?? <Icon name='layers' size={12} />}</span>
    </Row>
  ));

  return (
    <nav
      className='max-[999px]:mb-6 min-[1000px]:sticky min-[1000px]:top-5'
      aria-label={COPY.label}
    >
      <div className='ml-2.5 max-[999px]:hidden'>
        <Cap as='h3' gap='sm'>
          {COPY.label}
        </Cap>
      </div>
      <div className='flex gap-x-[26px] gap-y-1.5 max-[999px]:[scrollbar-width:none] max-[999px]:overflow-x-auto max-[999px]:pb-1.5 min-[1000px]:flex-col min-[1000px]:gap-0.5 max-[999px]:[&::-webkit-scrollbar]:hidden'>
        {rows}
      </div>
    </nav>
  );
}

export default RecordBosses;
