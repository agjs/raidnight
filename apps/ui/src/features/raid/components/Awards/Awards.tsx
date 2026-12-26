/* Who got what in this raid, as the addon recorded it. Shown on the loot tab once there is something to show. */
import { ItemName } from "@/components/core/ItemName/index";
import { PlayerLink } from "@/components/core/PlayerLink/index";

import { COPY } from "@/features/raid/components/Awards/Awards.constants";
import { useAwardRows } from "@/features/raid/components/Awards/Awards.hooks";
import type { IAwardsProps } from "@/features/raid/components/Awards/Awards.types";

export function Awards(props: IAwardsProps) {
  const rows = useAwardRows(props);

  const items = rows.map(({ key, award, known, characterId, how, boss }) => (
    <li
      key={key}
      className='grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.2fr)] items-baseline gap-4 border-t border-hairline py-[9px] last:border-b max-[700px]:grid-cols-1 max-[700px]:gap-0.5'
    >
      <span>
        {known === null ? (
          award.itemName
        ) : (
          <ItemName item={known.item} bossName={known.bossName} />
        )}
      </span>
      <span>
        <PlayerLink name={award.playerName} characterId={characterId} />
      </span>
      <span className='text-right text-[13.5px] text-dim max-[700px]:text-left'>
        {how}
        {boss}
      </span>
    </li>
  ));

  if (rows.length === 0) {
    return null;
  }

  return (
    <section className='mb-7' aria-labelledby='awards-title'>
      <h2
        className='m-0 mb-3 text-[11px] font-extrabold tracking-[.18em] text-brass uppercase'
        id='awards-title'
      >
        {COPY.title}
      </h2>
      <ul className='m-0 list-none p-0'>{items}</ul>
    </section>
  );
}

export default Awards;
