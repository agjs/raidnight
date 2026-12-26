/**
 * The player's record: attendance, benching, no-shows, late cancellations and gear, as the leaders' priorities see them.
 */
import { useFacts } from "@/features/you/components/Facts/Facts.hooks";
import type { IFactsProps } from "@/features/you/components/Facts/Facts.types";

const REC =
  "grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3 mb-[26px] max-[700px]:grid-cols-2";

export function Facts(props: IFactsProps) {
  const facts = useFacts(props);

  const factsItems = facts.map((fact) => (
    <div key={fact.label}>
      <div className='mb-1.5 text-[11px] font-extrabold tracking-[.12em] text-muted uppercase'>
        {fact.label}
      </div>
      <div className='text-[32px] leading-none font-semibold tracking-[-0.04em] text-fg'>
        {fact.value}
      </div>
      <p className='mx-0 mt-1.5 mb-0 text-[13.5px] leading-[1.4] text-dim'>
        {fact.text}
      </p>
    </div>
  ));

  return <div className={REC}>{factsItems}</div>;
}

export default Facts;
