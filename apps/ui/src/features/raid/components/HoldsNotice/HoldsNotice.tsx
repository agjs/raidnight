/* Items held for a player on this raid. Shown above the tabs, so everyone sees it before they commit. */
import { ItemName } from "@/components/core/ItemName/index";
import { PlayerLink } from "@/components/core/PlayerLink/index";
import { Cap } from "@/components/ui/Cap/index";
import { Card } from "@/components/ui/Card/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/HoldsNotice/HoldsNotice.constants";
import { useHoldsNotice } from "@/features/raid/components/HoldsNotice/HoldsNotice.hooks";
import type { IHoldsNoticeProps } from "@/features/raid/components/HoldsNotice/HoldsNotice.types";

export function HoldsNotice(props: IHoldsNoticeProps) {
  const { title, rows } = useHoldsNotice(props);

  const items = rows.map(({ hold, found, reason }) => (
    <li
      key={hold.itemId}
      className='grid gap-0.5 border-t border-hairline py-2.5 first:border-t-0'
    >
      {found === null ? (
        <b>{hold.itemName}</b>
      ) : (
        <ItemName item={found.item} bossName={found.bossName} />
      )}
      <span className='text-[14px] text-fg-soft'>
        {COPY.heldFor}{" "}
        <PlayerLink name={hold.heldFor} characterId={hold.playerId} />
        {reason !== null && (
          <>
            {COPY.reasonSeparator}
            {reason}
          </>
        )}
      </span>
      <small className='text-[12.5px] text-dim'>
        {COPY.setBy}
        <PlayerLink name={hold.setBy} />
      </small>
    </li>
  ));

  if (rows.length === 0) {
    return null;
  }

  return (
    <Card as='section' gap='lg' aria-label={COPY.label}>
      <div className='mb-1.5 flex items-center gap-2'>
        <Icon name='lock' size={14} />
        <Cap as='h3'>{title}</Cap>
      </div>
      <p className='m-0 mb-2.5 text-[13.5px] text-dim'>{COPY.lead}</p>
      <ul className='m-0 list-none p-0'>{items}</ul>
    </Card>
  );
}

export default HoldsNotice;
