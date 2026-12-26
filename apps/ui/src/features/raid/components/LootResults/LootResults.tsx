import { Cap } from "@/components/ui/Cap/index";

import { useLootResults } from "@/features/raid/components/LootResults/LootResults.hooks";
import type { ILootResultsProps } from "@/features/raid/components/LootResults/LootResults.types";
import { LootRowList } from "@/features/raid/components/LootRowList/index";

export function LootResults(props: ILootResultsProps) {
  const { sections, emptyText, viewMode, rowContext } = props;
  const { isEmpty } = useLootResults(props);

  if (isEmpty) {
    return (
      <p className='mt-3 mb-0 max-w-[640px] text-[14px] text-dim'>
        {emptyText}
      </p>
    );
  }

  return sections.map((section) => (
    <div className='mb-3.5 not-first:mt-[26px]' key={section.key}>
      {section.heading !== null && (
        <Cap as='h3' gap='md'>
          {section.heading}
        </Cap>
      )}
      <LootRowList
        rows={section.rows}
        viewMode={viewMode}
        rowContext={rowContext}
      />
    </div>
  ));
}

export default LootResults;
