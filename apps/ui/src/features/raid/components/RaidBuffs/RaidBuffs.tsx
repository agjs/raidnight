// What the raid gets on this boss: who runs which totem, aura, shout or pet, and the raid-wide buffs nobody can run.
import { Cap } from "@/components/ui/Cap/index";

import { COPY } from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";
import { useRaidBuffs } from "@/features/raid/components/RaidBuffs/RaidBuffs.hooks";
import type { IRaidBuffsProps } from "@/features/raid/components/RaidBuffs/RaidBuffs.types";

export function RaidBuffs(props: IRaidBuffsProps) {
  const view = useRaidBuffs(props);

  if (!view.isShown) {
    return null;
  }

  const missing = view.missing.map((buff) => (
    <p className='m-0 text-warn' key={buff.id}>
      {buff.text}
    </p>
  ));
  const asides = view.asides.map((aside) => (
    <p className='m-0 text-dim' key={aside.id}>
      {aside.text}
    </p>
  ));
  const providers = view.providers.map((provider) => (
    <div
      className='mb-1 grid break-inside-avoid grid-cols-[84px_minmax(0,1fr)] gap-x-3'
      key={provider.id}
    >
      <dt className='truncate font-bold text-fg'>{provider.name}</dt>
      <dd className='m-0 min-w-0 text-muted'>{provider.runs}</dd>
    </div>
  ));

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
