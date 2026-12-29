/*
 * The menu on the player's name in the top bar: everything that is about them. Their profile and raids, their usual
 * raid times (which open in their drawer), their Discord messages and characters, and signing out.
 */
import type { ReactNode } from "react";

import { RaidTimesDialog } from "@/components/core/RaidTimesDialog/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import type { IconName } from "@/components/ui/Icon/index";
import { Menu } from "@/components/ui/Menu/index";
import { Popover } from "@/components/ui/Popover/index";
import { Row, RowLink, RowName, RowText } from "@/components/ui/Row/index";

import {
  COPY,
  MENU_WIDTH,
  PATHS
} from "@/features/you/components/AccountMenu/AccountMenu.constants";
import { useAccountMenu } from "@/features/you/components/AccountMenu/AccountMenu.hooks";
import type { IAccountMenuProps } from "@/features/you/components/AccountMenu/AccountMenu.types";

const META = "ml-auto text-[12.5px] font-medium whitespace-nowrap text-dim";

function RowBody({
  icon,
  name,
  meta
}: {
  icon: IconName;
  name: string;
  meta?: ReactNode;
}) {
  return (
    <>
      <Icon name={icon} tone='brass' />
      <RowText>
        <RowName>{name}</RowName>
      </RowText>
      {meta !== undefined && <small className={META}>{meta}</small>}
    </>
  );
}

export function AccountMenu(props: IAccountMenuProps) {
  const view = useAccountMenu();

  return (
    <div className='relative flex items-center self-stretch' ref={view.boxRef}>
      <Button
        variant='ghost'
        size='text'
        aria-haspopup='menu'
        aria-expanded={view.open}
        aria-label={COPY.label}
        onClick={view.onToggle}
      >
        <b
          className='text-[15px] font-bold max-[800px]:max-w-[42vw] max-[800px]:truncate'
          style={{ color: props.colour }}
        >
          {props.firstName}
        </b>
        <span className='ml-2 flex flex-none'>
          <Icon name='chevron' size={13} turn='down' />
        </span>
      </Button>
      {view.open && (
        <Popover placement='bottom-end' width={MENU_WIDTH}>
          <Menu floating role='menu'>
            <p className='mx-2.5 mt-1 mb-2 text-[12.5px] text-dim'>
              {props.cls}
              {COPY.dot}
              {props.roleText}
            </p>
            <RowLink
              role='menuitem'
              variant='menu'
              compact
              to={PATHS.profile}
              onClick={view.onClose}
            >
              <RowBody icon='players' name={COPY.profile} />
            </RowLink>
            <RowLink
              role='menuitem'
              variant='menu'
              compact
              to={PATHS.raids}
              onClick={view.onClose}
            >
              <RowBody icon='raid' name={COPY.yourRaids} />
            </RowLink>
            <Row
              role='menuitem'
              variant='menu'
              compact
              disabled={!view.canOpenTimes}
              onClick={view.onOpenTimes}
            >
              <RowBody
                icon='times'
                name={COPY.raidTimes}
                meta={view.timesText}
              />
            </Row>
            <RowLink
              role='menuitem'
              variant='menu'
              compact
              to={PATHS.account}
              onClick={view.onClose}
            >
              <RowBody
                icon='bell'
                name={COPY.discord}
                meta={view.messagesText}
              />
            </RowLink>
            <RowLink
              role='menuitem'
              variant='menu'
              compact
              to={PATHS.account}
              onClick={view.onClose}
            >
              <RowBody icon='users' name={COPY.characters} />
            </RowLink>
            {props.communities !== undefined && (
              <div className='mt-2.5 border-t border-hairline pt-3.5'>
                <div className='px-2.5 pb-2'>
                  <Cap gap='none'>{COPY.community}</Cap>
                </div>
                {props.communities(view.onClose)}
              </div>
            )}
            <div className='mt-2.5 border-t border-hairline pt-2.5'>
              <Row
                role='menuitem'
                variant='menu'
                compact
                onClick={view.onSignOut}
              >
                <RowBody icon='signout' name={COPY.signOut} />
              </Row>
            </div>
          </Menu>
        </Popover>
      )}
      {view.timesDrawer !== null && (
        <RaidTimesDialog usual={view.timesDrawer} onClose={view.onCloseTimes} />
      )}
    </div>
  );
}

export default AccountMenu;
