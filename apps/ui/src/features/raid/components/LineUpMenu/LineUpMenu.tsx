// The menu a player's frame opens while the line-up is edited: the moves for that player on this boss.
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { Menu } from "@/components/ui/Menu/index";
import { Popover } from "@/components/ui/Popover/index";
import { RowLink } from "@/components/ui/Row/index";

import { COPY } from "@/features/raid/components/LineUpMenu/LineUpMenu.constants";
import { useLineUpMenu } from "@/features/raid/components/LineUpMenu/LineUpMenu.hooks";
import type { ILineUpMenuProps } from "@/features/raid/components/LineUpMenu/LineUpMenu.types";
import { LineUpMenuRow } from "@/features/raid/components/LineUpMenuRow/index";
import { LineUpScope } from "@/features/raid/components/LineUpScope/index";

export function LineUpMenu(props: ILineUpMenuProps) {
  const view = useLineUpMenu(props);

  const rowNodes = view.rows.map((row) => (
    <LineUpMenuRow
      key={row.key}
      roleIcon={row.roleIcon}
      iconName={row.iconName}
      disabled={row.disabled}
      onSelect={row.onSelect}
    >
      <b className='block text-[14.5px]'>{row.title}</b>
      {row.warning !== null ? (
        <em
          className='mt-px block overflow-hidden text-[12.5px] leading-[1.35] text-ellipsis whitespace-nowrap text-warn not-italic'
          title={row.warning.title}
        >
          {row.warning.text}
        </em>
      ) : (
        <small className='mt-px block text-[12.5px] leading-[1.35] text-dim'>
          {row.hint}
        </small>
      )}
      {row.note !== null && (
        <small className='mt-px block text-[12.5px] leading-[1.35] text-dim'>
          {row.note}
        </small>
      )}
      {row.skipped !== null && (
        <small
          className='mt-px block overflow-hidden text-[12.5px] leading-[1.35] text-ellipsis whitespace-nowrap text-dim'
          title={row.skipped.title}
        >
          {row.skipped.text}
        </small>
      )}
    </LineUpMenuRow>
  ));

  return (
    <Popover sheet>
      <Menu floating role='menu' aria-label={view.ariaLabel}>
        <div className='flex items-start gap-2.5 pb-1.5 pl-1'>
          <div className='min-w-0 flex-1'>
            <b className='block text-[14.5px] text-fg'>{view.title}</b>
            <small className='block text-[12.5px] text-dim'>
              {view.subtitle}
            </small>
          </div>
          <Button
            variant='ghost'
            size='icon'
            aria-label={COPY.close}
            onClick={view.onClose}
          >
            <Icon name='close' />
          </Button>
        </div>
        {view.profile !== null && (
          <div className='mb-1.5 border-b border-hairline pb-1.5'>
            <RowLink
              variant='menu'
              compact
              role='menuitem'
              to={view.profile.to}
            >
              <Icon name='players' />
              <span>
                <b className='block text-[14.5px] font-semibold'>
                  {view.profile.title}
                </b>
              </span>
            </RowLink>
          </div>
        )}
        {view.scope !== null && <LineUpScope {...view.scope} />}
        {view.isPending && (
          <p className='mx-2.5 mt-1.5 mb-2.5 text-[13px] text-dim'>
            {COPY.checking}
          </p>
        )}
        {view.isError && (
          <p className='mx-2.5 mt-1.5 mb-2.5 text-[13px] text-dim'>
            {COPY.failed}
          </p>
        )}
        {view.emptyText !== null && (
          <p className='mx-2.5 mt-1.5 mb-2.5 text-[13px] text-dim'>
            {view.emptyText}
          </p>
        )}
        {rowNodes}
        {view.swap !== null && (
          <LineUpMenuRow
            roleIcon={null}
            iconName='users'
            disabled={false}
            onSelect={view.swap.onSelect}
          >
            <b className='block text-[14.5px]'>{COPY.swapWithLabel}</b>
            <small className='mt-px block text-[12.5px] leading-[1.35] text-dim'>
              {COPY.thenPick}
            </small>
          </LineUpMenuRow>
        )}
        {view.tentative !== null && (
          <LineUpMenuRow
            roleIcon={null}
            iconName='help'
            disabled={false}
            onSelect={view.tentative.onSelect}
          >
            <b className='block text-[14.5px]'>{view.tentative.title}</b>
            <small className='mt-px block text-[12.5px] leading-[1.35] text-dim'>
              {view.tentative.hint}
            </small>
          </LineUpMenuRow>
        )}
        {view.standby !== null && (
          <LineUpMenuRow
            roleIcon={null}
            iconName='minus'
            disabled={false}
            onSelect={view.standby.onSelect}
          >
            <b className='block text-[14.5px]'>{view.standby.title}</b>
            <small className='mt-px block text-[12.5px] leading-[1.35] text-dim'>
              {view.standby.hint}
            </small>
          </LineUpMenuRow>
        )}
        {view.remove !== null && (
          <LineUpMenuRow
            roleIcon={null}
            iconName='out'
            disabled={false}
            onSelect={view.remove.onSelect}
          >
            <b className='block text-[14.5px]'>{COPY.removeFromRaid}</b>
            <small className='mt-px block text-[12.5px] leading-[1.35] text-dim'>
              {COPY.removeHint}
            </small>
          </LineUpMenuRow>
        )}
      </Menu>
    </Popover>
  );
}

export default LineUpMenu;
