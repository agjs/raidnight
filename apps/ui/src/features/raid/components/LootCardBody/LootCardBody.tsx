import { useLootCardBody } from "@/features/raid/components/LootCardBody/LootCardBody.hooks";
import type { ILootCardBodyProps } from "@/features/raid/components/LootCardBody/LootCardBody.types";

export function LootCardBody(props: ILootCardBodyProps) {
  const { weapon, stats, effects, notes } = useLootCardBody(props);

  const statItems = stats.map((text) => <li key={text}>{text}</li>);
  const effectLines = effects.map((text) => (
    <p key={text} className='my-0 max-w-[640px] text-[14px] text-[#7fd69a]'>
      {text}
    </p>
  ));
  const noteLines = notes.map((text) => (
    <p key={text} className='my-0 max-w-[640px] text-[14px] text-brass'>
      {text}
    </p>
  ));

  return (
    <div className='flex flex-col gap-1.5 border-t border-hairline pt-3'>
      {weapon !== null && (
        <p className='my-0 max-w-[640px] text-[14px] font-semibold text-fg'>
          {weapon}
        </p>
      )}
      {stats.length > 0 && (
        <ul className='my-0 grid list-none grid-cols-[1fr_1fr] gap-x-3.5 gap-y-0.5 pl-0 text-fg'>
          {statItems}
        </ul>
      )}
      {effectLines}
      {noteLines}
    </div>
  );
}

export default LootCardBody;
