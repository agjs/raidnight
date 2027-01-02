// What the raid gets on this boss: who runs which totem, aura, shout or pet, and the raid-wide buffs nobody can run.
import { Cap } from "@/components/ui/Cap/index";
import { Hint } from "@/components/ui/Hint/index";

import {
  BUFF_NUMBERS,
  BUFF_WHO,
  COPY,
  RAID_BUFFS_CLASS
} from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";
import { useRaidBuffs } from "@/features/raid/components/RaidBuffs/RaidBuffs.hooks";
import type {
  IBuffLine,
  IBuffProvider,
  IRaidBuffsProps
} from "@/features/raid/components/RaidBuffs/RaidBuffs.types";

/** A quiet last line of a buff's tooltip. */
function noteOf(note: string) {
  return (
    <span className={BUFF_WHO} key={note}>
      {note}
    </span>
  );
}

/** A buff as a pill that says what the buff does when pointed at, and the quiet words after it. */
function buffOf(line: IBuffLine) {
  const notes = line.notes.map(noteOf);

  return (
    <span className={RAID_BUFFS_CLASS.buff} key={line.id}>
      <Hint label={line.label} title={line.title} tone='chip'>
        {line.gives}
        <span className={BUFF_NUMBERS}>{line.numbers}</span>
        {notes}
      </Hint>
    </span>
  );
}

/** One player and the buffs they run. */
function rowOf(provider: IBuffProvider) {
  const runs = provider.runs.map(buffOf);

  return (
    <div className={RAID_BUFFS_CLASS.row} key={provider.id}>
      <dt className={RAID_BUFFS_CLASS.name} style={provider.style}>
        {provider.name}
      </dt>
      <dd className={RAID_BUFFS_CLASS.runs}>{runs}</dd>
    </div>
  );
}

/** One of the two lists of players. */
function columnOf(column: { id: string; providers: IBuffProvider[] }) {
  const rows = column.providers.map(rowOf);

  return (
    <div className={RAID_BUFFS_CLASS.column} key={column.id}>
      {rows}
    </div>
  );
}

export function RaidBuffs(props: IRaidBuffsProps) {
  const view = useRaidBuffs(props);

  if (!view.isShown) {
    return null;
  }

  const missing = view.missing.map(buffOf);
  const asides = view.asides.map(buffOf);
  const columns = view.columns.map(columnOf);

  return (
    <section className={RAID_BUFFS_CLASS.section}>
      <Cap as='h3' gap='md'>
        {COPY.heading}
      </Cap>
      {missing.length > 0 && (
        <div className={RAID_BUFFS_CLASS.missing}>
          <span className={RAID_BUFFS_CLASS.label}>{COPY.missing}</span>
          <div className={RAID_BUFFS_CLASS.lines}>{missing}</div>
        </div>
      )}
      <dl className={RAID_BUFFS_CLASS.list}>{columns}</dl>
      {asides.length > 0 && (
        <div className={RAID_BUFFS_CLASS.asides}>
          <span className={RAID_BUFFS_CLASS.label}>{COPY.notCounted}</span>
          <div className={RAID_BUFFS_CLASS.lines}>{asides}</div>
        </div>
      )}
    </section>
  );
}

export default RaidBuffs;
