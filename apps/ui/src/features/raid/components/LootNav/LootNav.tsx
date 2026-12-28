import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row } from "@/components/ui/Row/index";

import { COPY } from "@/features/raid/components/LootNav/LootNav.constants";
import { useLootNav } from "@/features/raid/components/LootNav/LootNav.hooks";
import type {
  ILootNavProps,
  INavButton
} from "@/features/raid/components/LootNav/LootNav.types";

// a column of rows on wide screens; one scrolling line (no scrollbar) on narrow ones
const NAV_LIST =
  "flex flex-col gap-0.5 max-[999px]:mb-2 max-[999px]:flex-row max-[999px]:gap-1 max-[999px]:overflow-x-auto max-[999px]:[scrollbar-width:none] max-[999px]:[&::-webkit-scrollbar]:hidden";

function toNavButton(button: INavButton) {
  return (
    <Row
      key={button.key}
      variant='nav'
      on={button.isOn}
      onClick={button.onSelect}
    >
      <Icon name={button.icon} />
      <span>{button.label}</span>
      <i>{button.count}</i>
    </Row>
  );
}

export function LootNav(props: ILootNavProps) {
  const { filterButtons, kindButtons } = useLootNav(props);
  const filters = filterButtons.map(toNavButton);
  const kinds = kindButtons.map(toNavButton);

  return (
    <aside className='mb-0 max-[999px]:mb-4 min-[1000px]:sticky min-[1000px]:top-5'>
      <div className='ml-2.5 max-[999px]:hidden'>
        <Cap as='h3' gap='sm'>
          {COPY.show}
        </Cap>
      </div>
      <div className={NAV_LIST} role='group' aria-label={COPY.showLabel}>
        {filters}
      </div>
      {kinds.length > 0 && (
        <>
          <div className='ml-2.5 max-[999px]:hidden'>
            <Cap as='h3' gap='sm' lead='always'>
              {COPY.kind}
            </Cap>
          </div>
          <div className={NAV_LIST} role='group' aria-label={COPY.kindLabel}>
            {kinds}
          </div>
        </>
      )}
    </aside>
  );
}

export default LootNav;
