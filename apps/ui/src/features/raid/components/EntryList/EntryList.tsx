/*
 * Leaders only: the signed-up players who cannot walk into this raid, by name. One line for those the game says
 * are not attuned, one for those it was never asked about. How far each one is stays with the player. Nothing is
 * shown while everyone can enter.
 */
import { Fragment } from "react";
import { Link } from "react-router-dom";

import { Cap } from "@/components/ui/Cap/index";

import { COPY } from "@/features/raid/components/EntryList/EntryList.constants";
import { useEntryList } from "@/features/raid/components/EntryList/EntryList.hooks";
import type {
  IEntryGroup,
  IEntryListProps,
  IEntryListViewProps
} from "@/features/raid/components/EntryList/EntryList.types";

function EntryGroup({ group }: { group: IEntryGroup }) {
  const names = group.players.map((player, index) => (
    <Fragment key={player.id}>
      {index > 0 && COPY.separator}
      {player.to === null ? (
        player.name
      ) : (
        <Link to={player.to}>{player.name}</Link>
      )}
    </Fragment>
  ));

  return (
    <p className='m-0 flex gap-4 py-1.5 text-[14px] leading-[1.5] max-[800px]:flex-col max-[800px]:gap-0'>
      <span className='w-[130px] shrink-0 text-muted'>{group.label}</span>
      <span className='min-w-0 text-fg'>{names}</span>
    </p>
  );
}

export function EntryListView({ heading, groups }: IEntryListViewProps) {
  if (groups.length === 0) {
    return null;
  }

  const lines = groups.map((group) => (
    <EntryGroup key={group.label} group={group} />
  ));

  return (
    <section className='mt-7'>
      <Cap as='h3' gap='md'>
        {heading}
      </Cap>
      {lines}
    </section>
  );
}

export function EntryList(props: IEntryListProps) {
  const view = useEntryList(props);

  return <EntryListView {...view} />;
}

export default EntryList;
