import { cn } from "@/lib/classnames/cn";

import { Row } from "@/components/ui/Row/index";

import { COPY } from "@/features/raid/components/BossStrip/BossStrip.constants";
import { useBossStrip } from "@/features/raid/components/BossStrip/BossStrip.hooks";
import type { IBossStripProps } from "@/features/raid/components/BossStrip/BossStrip.types";

export function BossStrip(props: IBossStripProps) {
  const items = useBossStrip(props);
  const buttons = items.map((item) => (
    <Row
      key={item.name}
      variant='rail'
      on={item.isCurrent}
      onClick={item.onSelect}
    >
      <span>
        <b>
          {item.name}
          {item.hasPick && (
            <i
              className='ml-1 inline-block size-[7px] rounded-full bg-brass align-middle'
              title={COPY.reserveTitle}
            />
          )}
        </b>
        {item.note !== null && (
          <small
            className={cn(
              "block text-[11.5px] font-medium",
              item.note.kind === "sit" ? "text-warn" : "text-dim"
            )}
          >
            {item.note.text}
          </small>
        )}
      </span>
      <span>{item.ordinal}</span>
    </Row>
  ));

  return (
    <div className='flex flex-wrap gap-x-[30px] gap-y-1.5 before:mb-2 before:ml-2.5 before:hidden before:text-[11px] before:font-extrabold before:tracking-[.14em] before:text-brass before:uppercase max-[700px]:flex-nowrap max-[700px]:overflow-x-auto max-[700px]:pb-1.5 min-[1000px]:flex-col min-[1000px]:flex-nowrap min-[1000px]:gap-0.5 min-[1000px]:before:block min-[1000px]:before:content-["Bosses"]'>
      {buttons}
    </div>
  );
}

export default BossStrip;
