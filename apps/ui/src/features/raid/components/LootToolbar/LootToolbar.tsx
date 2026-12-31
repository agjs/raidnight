import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { Search, SearchInput } from "@/components/ui/Search/index";
import { Seg, SegButton } from "@/components/ui/Seg/index";

import { COPY } from "@/features/raid/components/LootToolbar/LootToolbar.constants";
import { useLootToolbar } from "@/features/raid/components/LootToolbar/LootToolbar.hooks";
import type { ILootToolbarProps } from "@/features/raid/components/LootToolbar/LootToolbar.types";

export function LootToolbar(props: ILootToolbarProps) {
  const view = useLootToolbar(props);
  const owned = props.owned && props.owned.count > 0 ? props.owned : null;

  return (
    <div className='flex flex-wrap items-center gap-3.5'>
      <Search>
        <Icon name='search' />
        <SearchInput
          type='search'
          placeholder={COPY.searchPlaceholder}
          aria-label={COPY.searchLabel}
          value={props.query}
          onChange={view.onSearch}
        />
      </Search>
      {owned && (
        <Button variant='quiet' size='small' onClick={owned.onToggle}>
          {owned.shown ? COPY.hideOwned : COPY.showOwned} ({owned.count})
        </Button>
      )}
      <div className='max-[800px]:hidden'>
        <Seg role='group' aria-label={COPY.viewLabel}>
          <SegButton
            size='small'
            on={view.isCards}
            aria-pressed={view.isCards}
            onClick={view.onShowCards}
          >
            <Icon name='grid' />
            {COPY.cards}
          </SegButton>
          <SegButton
            size='small'
            on={view.isList}
            aria-pressed={view.isList}
            onClick={view.onShowList}
          >
            <Icon name='record' />
            {COPY.list}
          </SegButton>
        </Seg>
      </div>
    </div>
  );
}

export default LootToolbar;
