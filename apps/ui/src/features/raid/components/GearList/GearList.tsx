/*
 * Leaders only: the players under this raid's gear bar. Those the bar turned away can be let in anyway; those who
 * signed up before the bar stood where it stands stay in the raid, and can be removed here. A quiet list under
 * the line-up, the same shape as the removed players' list; nothing is shown while nobody is under the bar.
 */
import { Link } from "react-router-dom";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Who, WhoLine, WhoName } from "@/components/ui/Who/index";

import { COPY } from "@/features/raid/components/GearList/GearList.constants";
import { useGearList } from "@/features/raid/components/GearList/GearList.hooks";
import type {
  IGearListProps,
  IGearListViewProps
} from "@/features/raid/components/GearList/GearList.types";

export function GearListView({ heading, rows }: IGearListViewProps) {
  if (rows.length === 0) {
    return null;
  }

  // on a phone the action drops under the player and their score, so neither is squeezed
  const items = rows.map((row) => (
    <div
      key={row.id}
      className='flex flex-wrap items-center gap-x-4 gap-y-2.5 border-b border-hairline py-3 last:border-b-0'
    >
      <div className='min-w-[220px] flex-1'>
        <Who picture={<ClassIcon cls={row.cls} size={32} />}>
          <WhoName>
            {row.to === null ? row.name : <Link to={row.to}>{row.name}</Link>}
          </WhoName>
          <WhoLine>{row.line}</WhoLine>
        </Who>
      </div>
      {row.isSignedUp ? (
        <Button variant='steel' size='small' onClick={row.onRemove}>
          <Icon name='out' />
          {COPY.remove}
        </Button>
      ) : (
        <Button variant='steel' size='small' onClick={row.onLetIn}>
          <Icon name='tick' />
          {COPY.letIn}
        </Button>
      )}
    </div>
  ));

  return (
    <section className='mt-7'>
      <Cap as='h3' gap='md'>
        {heading}
      </Cap>
      {items}
    </section>
  );
}

export function GearList(props: IGearListProps) {
  const view = useGearList(props);

  return <GearListView {...view} />;
}

export default GearList;
