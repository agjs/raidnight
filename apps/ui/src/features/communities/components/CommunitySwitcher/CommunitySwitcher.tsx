import { communityPath } from "@/lib/community/community";

import { Crest } from "@/components/core/Crest/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { Menu } from "@/components/ui/Menu/index";
import { Popover } from "@/components/ui/Popover/index";
import { RowLink, RowName, RowText } from "@/components/ui/Row/index";

import {
  COMMUNITY_MENU_COPY,
  COMMUNITY_MENU_PATHS
} from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.constants";
import { useCommunityMenu } from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.hooks";
import type {
  ICommunityMenuProps,
  ICommunityRowsProps,
  IMenuEntry
} from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.types";
import { orderEntries } from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.utils";

function MenuEntry({ entry }: { entry: IMenuEntry }) {
  return (
    <RowLink
      role='menuitem'
      variant='menu'
      compact
      on={entry.isCurrent}
      href={communityPath(entry.slug)}
    >
      <Crest crest={entry.crest} size={26} />
      <RowText>
        <RowName>{entry.name}</RowName>
      </RowText>
      {entry.isCurrent && <Icon name='tick' />}
    </RowLink>
  );
}

function AllCommunities({
  inside,
  onClose
}: {
  inside: boolean;
  onClose: () => void;
}) {
  const label = (
    <>
      <Icon name='search' />
      <RowText>
        <RowName>{COMMUNITY_MENU_COPY.allCommunities}</RowName>
      </RowText>
    </>
  );

  if (inside) {
    return (
      <RowLink
        role='menuitem'
        variant='menu'
        compact
        to={COMMUNITY_MENU_PATHS.communities}
        onClick={onClose}
      >
        {label}
      </RowLink>
    );
  }

  return (
    <RowLink
      role='menuitem'
      variant='menu'
      compact
      href={COMMUNITY_MENU_PATHS.communities}
    >
      {label}
    </RowLink>
  );
}

/** The current community's own page: the one to read, and the link to send to someone who might join. */
function OwnPage({ slug }: { slug: string }) {
  return (
    <RowLink
      role='menuitem'
      variant='menu'
      compact
      href={`${COMMUNITY_MENU_PATHS.communities}/${encodeURIComponent(slug)}`}
    >
      <Icon name='open' />
      <RowText>
        <RowName>{COMMUNITY_MENU_COPY.page}</RowName>
      </RowText>
    </RowLink>
  );
}

/** The rows alone, for a menu that holds more than communities: the player's communities, then the list of all. */
export function CommunityRows(props: ICommunityRowsProps) {
  const entryRows = orderEntries(props.communities, props.current.slug).map(
    (entry) => <MenuEntry key={entry.slug} entry={entry} />
  );

  return (
    <>
      {entryRows}
      <OwnPage slug={props.current.slug} />
      <AllCommunities inside={props.inside} onClose={props.onClose} />
    </>
  );
}

export function CommunityMenu(props: ICommunityMenuProps) {
  const view = useCommunityMenu(props);
  const entryRows = view.entries.map((entry) => (
    <MenuEntry key={entry.slug} entry={entry} />
  ));

  return (
    <div
      className="relative flex items-center self-stretch pl-[30px] before:absolute before:top-1/2 before:left-0 before:-mt-[11px] before:h-[22px] before:w-px before:bg-rule-strong before:content-[''] max-[800px]:ml-auto max-[800px]:pl-0 max-[800px]:before:hidden"
      ref={view.boxRef}
    >
      <Button
        variant='ghost'
        size='text'
        aria-haspopup='menu'
        aria-expanded={view.open}
        aria-label={view.label}
        title={props.current.name}
        onClick={view.onToggle}
      >
        <Crest crest={props.current.crest} size={30} />
        <span className='ml-2 flex flex-none'>
          <Icon name='chevron' size={13} turn='down' />
        </span>
      </Button>
      {view.open && (
        <Popover placement='bottom-end' width={270}>
          <Menu floating role='menu'>
            {entryRows}
            <div className='mt-1 border-t border-hairline pt-1'>
              <OwnPage slug={props.current.slug} />
              <AllCommunities inside={props.inside} onClose={view.onClose} />
            </div>
          </Menu>
        </Popover>
      )}
    </div>
  );
}

export default CommunityMenu;
