/** What an addon report will change, shown before it is saved. */
import { Cap } from "@/components/ui/Cap/index";

import { COPY } from "@/features/raid/components/AddonPreview/AddonPreview.constants";
import { useAddonPreview } from "@/features/raid/components/AddonPreview/AddonPreview.hooks";
import type { IAddonPreviewProps } from "@/features/raid/components/AddonPreview/AddonPreview.types";

export function AddonPreview({ view }: IAddonPreviewProps) {
  const model = useAddonPreview(view);

  const changeRows = model.changes.map((row) => (
    <li
      key={row.key}
      className='flex justify-between gap-4 border-t border-hairline py-2 text-[14px]'
    >
      <span>{row.name}</span>
      <span className={row.className}>{row.detail}</span>
    </li>
  ));

  const lootRows = model.loot.map((row) => (
    <li
      key={row.key}
      className='flex justify-between gap-4 border-t border-hairline py-2 text-[14px]'
    >
      <span>{row.name}</span>
      <span className='text-right text-fg-soft'>{row.detail}</span>
    </li>
  ));

  return (
    <div className='mt-1.5 flex-none'>
      <p className='leading-[1.6] text-fg-soft'>
        <b>{model.killsText}</b>
        {model.summaryText}
      </p>
      {model.changes.length > 0 && (
        <>
          <Cap as='h3' gap='md' lead='sm'>
            {COPY.attendance}
          </Cap>
          <ul className='m-0 list-none p-0'>{changeRows}</ul>
        </>
      )}
      {model.isUnchanged && (
        <p className='leading-[1.6] text-fg-soft'>{COPY.matches}</p>
      )}
      {model.isUnpulled && (
        <p className='leading-[1.6] text-fg-soft'>{COPY.noPull}</p>
      )}
      {model.loot.length > 0 && (
        <>
          <Cap as='h3' gap='md' lead='sm'>
            {COPY.loot}
          </Cap>
          <ul className='m-0 list-none p-0'>{lootRows}</ul>
        </>
      )}
      {model.strangersText !== null && (
        <p className='leading-[1.6] text-fg-soft'>{model.strangersText}</p>
      )}
      {model.unknownBossesText !== null && (
        <p className='leading-[1.6] text-fg-soft'>{model.unknownBossesText}</p>
      )}
    </div>
  );
}

export default AddonPreview;
