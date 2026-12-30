/*
 * Everything about the player on one page, as a phone's bottom bar opens it: what the menu on their name holds on a
 * wide screen, and the two pages the bar has no room for (Rules, and Settings for an admin).
 */
import {
  YOU_MENU_COPY,
  YOU_MENU_PATHS
} from "@/components/core/YouMenu/YouMenu.constants";
import { useYouMenu } from "@/components/core/YouMenu/YouMenu.hooks";
import { Icon } from "@/components/ui/Icon/index";
import { RowLink, RowName, RowText } from "@/components/ui/Row/index";

import { CommunityRows } from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher";
import { AccountMenu } from "@/features/you/components/AccountMenu/index";

function nothing() {
  return undefined;
}

function YouMenu() {
  const view = useYouMenu();

  if (view === null) {
    return null;
  }

  const { home } = view;
  const communityList = view.communities;
  const communityRows = (close: () => void) => (
    <CommunityRows
      current={home}
      communities={communityList}
      inside
      onClose={close}
    />
  );

  return (
    <AccountMenu
      page
      firstName={view.me.firstName}
      cls={view.me.cls}
      roleText={view.me.roleText}
      colour={view.me.colour}
      communities={communityRows}
      extra={
        <>
          <RowLink variant='menu' to={YOU_MENU_PATHS.rules} onClick={nothing}>
            <Icon name='record' tone='brass' />
            <RowText>
              <RowName>{YOU_MENU_COPY.rules}</RowName>
            </RowText>
          </RowLink>
          {view.home.admin && (
            <RowLink
              variant='menu'
              to={YOU_MENU_PATHS.settings}
              onClick={nothing}
            >
              <Icon name='settings' tone='brass' />
              <RowText>
                <RowName>{YOU_MENU_COPY.settings}</RowName>
              </RowText>
            </RowLink>
          )}
        </>
      }
    />
  );
}

export default YouMenu;
