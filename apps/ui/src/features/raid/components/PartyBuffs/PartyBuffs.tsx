// The party-only buffs that run in one in-game group: each a quiet label that says who runs it and for whom.
import { Hint } from "@/components/ui/Hint/index";

import { COPY } from "@/features/raid/components/PartyBuffs/PartyBuffs.constants";
import { usePartyBuffs } from "@/features/raid/components/PartyBuffs/PartyBuffs.hooks";
import type { IPartyBuffsProps } from "@/features/raid/components/PartyBuffs/PartyBuffs.types";
import {
  BUFF_NUMBERS,
  BUFF_WHO
} from "@/features/raid/components/RaidBuffs/RaidBuffs.constants";

export function PartyBuffs(props: IPartyBuffsProps) {
  const buffs = usePartyBuffs(props);

  if (buffs.length === 0) {
    return null;
  }

  const labels = buffs.map((buff) => (
    <li key={buff.key}>
      <Hint label={buff.label} title={buff.name}>
        {buff.gives}
        <span className={BUFF_NUMBERS}>{buff.numbers}</span>
        <span className={BUFF_WHO}>
          {buff.needs === null ? (
            <>
              <b>{buff.provider}</b>
              {COPY.runsItFor}
            </>
          ) : (
            <>
              {COPY.ifLead}
              <b>{buff.provider}</b>
              {COPY.has}
              {buff.needs}
              {COPY.itIsFor}
            </>
          )}
          {buff.gainers}.{buff.assumed && COPY.assumed}
        </span>
      </Hint>
    </li>
  ));

  return (
    <ul className='relative m-0 mt-2 flex list-none flex-wrap gap-x-3 gap-y-0.5 p-0'>
      {labels}
    </ul>
  );
}

export default PartyBuffs;
