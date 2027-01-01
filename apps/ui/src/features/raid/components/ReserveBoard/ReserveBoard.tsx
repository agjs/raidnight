/*
 * Everyone's reserves on the raid, for every member: by boss, each reserved item with who reserved it in the order
 * they did, or by player, each player with their picks and, apart, who has picked nothing. Read-only: a player
 * changes their own picks in the loot list.
 */
import { ItemName } from "@/components/core/ItemName/index";
import { PlayerLink } from "@/components/core/PlayerLink/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Seg, SegButton } from "@/components/ui/Seg/index";

import type { IBoardPerson } from "@/features/raid/Raid.types";
import { COPY } from "@/features/raid/components/ReserveBoard/ReserveBoard.constants";
import { useReserveBoardView } from "@/features/raid/components/ReserveBoard/ReserveBoard.hooks";
import type {
  IBoardBossSection,
  IBoardItemRow,
  IBoardItemView,
  IBoardPlayerRow,
  IBoardReserver,
  IReserveBoardProps
} from "@/features/raid/components/ReserveBoard/ReserveBoard.types";

const ROW =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-baseline gap-x-5 gap-y-0.5 border-t border-hairline py-[9px] last:border-b max-[700px]:grid-cols-1";
const NAMES = "flex flex-wrap gap-x-3 gap-y-0.5 text-[14.5px]";
const NOTE = "text-[13.5px] text-dim";

function toItemName(view: IBoardItemView) {
  return (
    <span key={view.key}>
      {view.item === null ? (
        <b>{view.name}</b>
      ) : (
        <ItemName item={view.item} bossName={view.bossName} />
      )}
      <span className={NOTE}>{view.timesText}</span>
    </span>
  );
}

function toReserver(who: IBoardReserver) {
  return (
    <span key={who.characterId}>
      <PlayerLink name={who.name} characterId={who.characterId} />
      <span className={NOTE}>{who.timesText}</span>
    </span>
  );
}

function toPerson(who: IBoardPerson) {
  return (
    <PlayerLink
      key={who.characterId}
      name={who.name}
      characterId={who.characterId}
    />
  );
}

function toItemRow(row: IBoardItemRow) {
  const reservedBy = row.reservedBy.map(toReserver);

  return (
    <li key={row.key} className={ROW}>
      <span>{toItemName(row)}</span>
      <span className={NAMES}>
        {reservedBy}
        {row.heldFor !== null && (
          <span className={NOTE}>
            {COPY.heldFor}
            {toPerson(row.heldFor)}
            {row.holdReason !== null && COPY.separator}
            {row.holdReason}
          </span>
        )}
        {row.saleText !== null && <span className={NOTE}>{row.saleText}</span>}
      </span>
    </li>
  );
}

function toBossSection(section: IBoardBossSection) {
  const rows = section.rows.map(toItemRow);

  return (
    <section key={section.key} className='mb-6'>
      <Cap as='h3' gap='sm'>
        {section.heading}
      </Cap>
      <ul className='m-0 list-none p-0'>{rows}</ul>
    </section>
  );
}

function toPlayerName(row: IBoardPlayerRow) {
  return (
    <span key={row.key}>
      <PlayerLink name={row.name} characterId={row.characterId} />
      {row.standby && (
        <span className={NOTE}>
          {COPY.separator}
          {COPY.standby}
        </span>
      )}
    </span>
  );
}

function toPlayerRow(row: IBoardPlayerRow) {
  const items = row.items.map(toItemName);

  return (
    <li key={row.key} className={ROW}>
      {toPlayerName(row)}
      <span className={NAMES}>{items}</span>
    </li>
  );
}

export function ReserveBoard(props: IReserveBoardProps) {
  const view = useReserveBoardView(props);

  if (view === null) {
    return null;
  }

  const sections = view.sections.map(toBossSection);
  const players = view.players.map(toPlayerRow);
  const without = view.without.map(toPlayerName);

  return (
    <div>
      <div className='mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3'>
        <p className='m-0 text-[14.5px] text-fg-soft'>{view.summary}</p>
        <Seg role='group' aria-label={COPY.viewLabel}>
          <SegButton
            size='small'
            on={view.isByBoss}
            aria-pressed={view.isByBoss}
            onClick={view.onByBoss}
          >
            <Icon name='raid' />
            {COPY.byBoss}
          </SegButton>
          <SegButton
            size='small'
            on={view.isByPlayer}
            aria-pressed={view.isByPlayer}
            onClick={view.onByPlayer}
          >
            <Icon name='users' />
            {COPY.byPlayer}
          </SegButton>
        </Seg>
      </div>
      {view.emptyText !== null && (
        <p className='m-0 mb-6 text-[14px] text-dim'>{view.emptyText}</p>
      )}
      {view.isByBoss && sections}
      {view.hasPlayerList && (
        <ul className='m-0 mb-6 list-none p-0'>{players}</ul>
      )}
      {view.hasWithout && (
        <section className='mb-6'>
          <Cap as='h3' gap='sm'>
            {view.withoutLabel}
          </Cap>
          <p className='m-0 flex flex-wrap gap-x-3 gap-y-1 text-[14.5px]'>
            {without}
          </p>
        </section>
      )}
    </div>
  );
}

export default ReserveBoard;
