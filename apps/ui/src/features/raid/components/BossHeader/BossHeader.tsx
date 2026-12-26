// The boss on the left with what it needs as one plain line; the one control, how the line-up is shown, on the right.
import { Icon } from "@/components/ui/Icon/index";
import { Seg, SegButton } from "@/components/ui/Seg/index";

import { COPY } from "@/features/raid/components/BossHeader/BossHeader.constants";
import { useBossHeader } from "@/features/raid/components/BossHeader/BossHeader.hooks";
import type { IBossHeaderProps } from "@/features/raid/components/BossHeader/BossHeader.types";

export function BossHeader(props: IBossHeaderProps) {
  const view = useBossHeader(props);
  const { name, need, showSwitch } = props;

  return (
    <div className='mb-5 flex flex-wrap items-center justify-between gap-x-[18px] gap-y-2'>
      <div>
        <h2 className='my-0 text-[28px] leading-[1.1] wrap-anywhere'>{name}</h2>
        <p className='mt-1 mb-0 text-[14px] wrap-anywhere text-muted'>
          {need.tanks}
          {COPY.separator}
          {need.healers}
          {COPY.separator}
          {need.damage}
          {view.guideUrl !== null && (
            <>
              {COPY.separator}
              <a
                className='text-fg-soft'
                href={view.guideUrl}
                target='_blank'
                rel='noopener noreferrer'
              >
                {COPY.fightGuide}
              </a>
            </>
          )}
        </p>
      </div>
      {showSwitch && (
        <Seg role='group' aria-label={COPY.showLabel}>
          <SegButton
            size='small'
            on={view.rolesPressed}
            aria-pressed={view.rolesPressed}
            onClick={props.onShowRoles}
          >
            <Icon name='users' />
            {COPY.byRole}
          </SegButton>
          <SegButton
            size='small'
            on={view.groupsPressed}
            aria-pressed={view.groupsPressed}
            onClick={props.onShowGroups}
          >
            <Icon name='raid' />
            {COPY.inGameGroups}
          </SegButton>
        </Seg>
      )}
    </div>
  );
}

export default BossHeader;
