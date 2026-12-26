// What changes in the line-up before this boss, said right under the boss heading.
import { COPY } from "@/features/raid/components/BossChanges/BossChanges.constants";
import { useBossChanges } from "@/features/raid/components/BossChanges/BossChanges.hooks";
import type { IBossChangesProps } from "@/features/raid/components/BossChanges/BossChanges.types";

export function BossChanges(props: IBossChangesProps) {
  const entries = useBossChanges(props);

  if (entries.length === 0) {
    return (
      <p className='mt-0 mb-[18px] flex flex-wrap items-baseline gap-x-[18px] gap-y-1.5 text-[13.5px] text-dim'>
        {COPY.same}
      </p>
    );
  }

  const lines = entries.map((entry) => (
    <span
      className='inline-flex items-start gap-1.5 text-fg-soft'
      key={entry.key}
    >
      <span className={entry.markClassName}>{entry.sign}</span>
      <span>
        <b>{entry.name}</b> {entry.text}
      </span>
    </span>
  ));

  return (
    <div className='mb-[18px] flex flex-wrap items-baseline gap-x-[18px] gap-y-1.5 text-[13.5px]'>
      <span className='basis-full text-[11px] font-extrabold tracking-[.18em] text-brass uppercase'>
        {COPY.heading}
      </span>
      {lines}
    </div>
  );
}

export default BossChanges;
