// What the raid gets on this boss: who runs which totem, aura, shout or pet, and the raid-wide buffs nobody can run.
import { Cap } from "@/components/ui/Cap/index";
import { Hint } from "@/components/ui/Hint/index";

import {
  BUFF_NUMBERS,
  COPY
} from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";
import { useRaidBuffs } from "@/features/raid/components/RaidBuffs/RaidBuffs.hooks";
import type {
  IBuffLine,
  IRaidBuffsProps
} from "@/features/raid/components/RaidBuffs/RaidBuffs.types";

/** A buff's name, which says what the buff does when pointed at, and the words after it. */
function lineOf(line: IBuffLine) {
  return (
    <span key={line.id}>
      <Hint label={line.label} title={line.title} tone='inherit'>
        {line.gives}
        <span className={BUFF_NUMBERS}>{line.numbers}</span>
      </Hint>
      {line.after}
    </span>
  );
}

export function RaidBuffs(props: IRaidBuffsProps) {
  const view = useRaidBuffs(props);

  if (!view.isShown) {
    return null;
  }

  const missing = view.missing.map((line) => (
    <p className='m-0 text-warn' key={line.id}>
      {COPY.no}
      {lineOf(line)}
    </p>
  ));
  const asides = view.asides.map((line) => (
    <p className='m-0 text-dim' key={line.id}>
      {lineOf(line)}
    </p>
  ));
  const providers = view.providers.map((provider) => {
    const runs = provider.runs.map(lineOf);

    return (
      <div
        className='mb-1 grid break-inside-avoid grid-cols-[84px_minmax(0,1fr)] gap-x-3'
        key={provider.id}
      >
        <dt className='truncate font-bold text-fg'>{provider.name}</dt>
        <dd className='m-0 min-w-0 text-muted'>{runs}</dd>
      </div>
    );
  });

  return (
    <section className='mb-[26px] text-[13.5px] leading-[1.45]'>
      <Cap as='h3' gap='md'>
        {COPY.heading}
      </Cap>
      {missing.length > 0 && <div className='mb-2.5'>{missing}</div>}
      <dl className='m-0 gap-x-8 min-[700px]:columns-2'>{providers}</dl>
      {asides.length > 0 && <div className='mt-2.5'>{asides}</div>}
      {view.hasAssumed && (
        <p className='mt-1 mb-0 text-dim'>{COPY.assumedNote}</p>
      )}
    </section>
  );
}

export default RaidBuffs;
