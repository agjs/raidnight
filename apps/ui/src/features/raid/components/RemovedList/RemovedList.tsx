/*
 * Leaders only: the players a leader took out of this raid, each with who did it and why, and the way back in.
 * A quiet list under the line-up; nothing is shown while nobody is removed.
 */
import { Link } from "react-router-dom";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Who, WhoLine, WhoName } from "@/components/ui/Who/index";

import { COPY } from "@/features/raid/components/RemovedList/RemovedList.constants";
import { useRemovedList } from "@/features/raid/components/RemovedList/RemovedList.hooks";
import type {
  IRemovedListProps,
  IRemovedListViewProps
} from "@/features/raid/components/RemovedList/RemovedList.types";

export function RemovedListView({ heading, rows }: IRemovedListViewProps) {
  if (rows.length === 0) {
    return null;
  }

  // on a phone the way back in drops under the player and the reason, so neither is squeezed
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
      <Button variant='steel' size='small' onClick={row.onAddBack}>
        <Icon name='undo' />
        {COPY.addBack}
      </Button>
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

export function RemovedList(props: IRemovedListProps) {
  const view = useRemovedList(props);

  return <RemovedListView {...view} />;
}

export default RemovedList;
