/*
 * Who got what in the fights shown: the gear by boss, with how each item was won, and under one closed line the
 * things that are not gear of this raid (crafting materials, recipes, crystals).
 */
import { ItemName } from "@/components/core/ItemName/index";
import { PlayerLink } from "@/components/core/PlayerLink/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Hint } from "@/components/ui/Hint/index";

import { COPY } from "@/features/raid/components/RecordLoot/RecordLoot.constants";
import { useRecordLoot } from "@/features/raid/components/RecordLoot/RecordLoot.hooks";
import type {
  IRecordLootProps,
  IRecordLootRow
} from "@/features/raid/components/RecordLoot/RecordLoot.types";

const LIST = "m-0 list-none p-0";
const ROW =
  "relative grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.1fr)] items-baseline gap-x-4 border-b border-hairline py-[9px] last:border-b-0 max-[640px]:grid-cols-[minmax(0,1fr)_auto] max-[640px]:gap-y-0.5";
const HOW =
  "text-right text-[13px] text-muted max-[640px]:col-span-2 max-[640px]:text-left";

function LootRows({ rows }: { rows: IRecordLootRow[] }) {
  return rows.map((row) => (
    <li key={row.key} className={ROW}>
      <span className='min-w-0'>
        {row.known === null ? (
          <span className='text-fg-soft'>{row.itemName}</span>
        ) : (
          <ItemName item={row.known.item} bossName={row.known.bossName} />
        )}
      </span>
      <span className='max-[640px]:text-right'>
        <PlayerLink
          name={row.player.name}
          characterId={row.player.characterId}
          cls={row.player.cls}
        />
      </span>
      {row.how !== null && (
        <span className={HOW}>
          {row.rolls === null ? (
            row.how
          ) : (
            <Hint label={row.how}>{row.rolls}</Hint>
          )}
        </span>
      )}
    </li>
  ));
}

export function RecordLoot(props: IRecordLootProps) {
  const view = useRecordLoot(props);
  const groups = view.groups.map((group) => (
    <div key={group.key} className='mb-5 last:mb-0'>
      {group.title !== null && (
        <h4 className='m-0 border-b border-rule pb-1.5 text-[14px] font-bold text-fg'>
          {group.title}
        </h4>
      )}
      <ul className={LIST}>
        <LootRows rows={group.rows} />
      </ul>
    </div>
  ));

  return (
    <section className='mt-10' aria-labelledby='record-loot-title'>
      <Cap as='h3' gap='sm' id='record-loot-title'>
        {COPY.title}
      </Cap>
      {view.empty !== null && (
        <p className='m-0 text-[14.5px] text-muted'>{view.empty}</p>
      )}
      {groups}
      {view.other.length > 0 && (
        <div className='mt-4 text-[14px]'>
          <Button
            variant='subtle'
            aria-expanded={view.isOtherOpen}
            onClick={view.onToggleOther}
          >
            {view.otherLabel}
          </Button>
          {view.isOtherOpen && (
            <ul className={LIST}>
              <LootRows rows={view.other} />
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

export default RecordLoot;
