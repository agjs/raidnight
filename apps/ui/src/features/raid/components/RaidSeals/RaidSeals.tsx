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

  if (items.length === 0) {
    return null;
  }

  return (
    <div className='-mt-2 mb-5 flex flex-wrap content-start gap-x-[22px] gap-y-1 text-[13.5px]'>
      {items}
    </div>
  );
}

export default RaidSeals;
