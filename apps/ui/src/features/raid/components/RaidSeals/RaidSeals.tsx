import { cn } from "@/lib/classnames/cn";

import { useRaidSeals } from "@/features/raid/components/RaidSeals/RaidSeals.hooks";
import type { IRaidSealsProps } from "@/features/raid/components/RaidSeals/RaidSeals.types";

// what is settled is said plainly; a dot marks only what is still open, red for a critical shortage
function dotClass(tone: string | undefined): string {
  return tone === "r" ? "bg-bad" : "bg-warn";
}

export function RaidSeals(props: IRaidSealsProps) {
  const seals = useRaidSeals(props);
  const items = seals.map((seal) => (
    <span key={seal.key} className='flex items-center gap-[7px] text-fg-soft'>
      {seal.className !== "g" && (
        <i
          className={cn("size-[7px] rounded-full", dotClass(seal.className))}
        />
      )}
      {seal.text}
    </span>
  ));

  return (
    <div className='mt-1 flex flex-wrap content-start gap-x-[18px] gap-y-1 text-[13px] [text-shadow:0_1px_14px_rgba(0,0,0,.85)]'>
      {items}
    </div>
  );
}

export default RaidSeals;
