/*
 * The raid a Lead section works on, shown as the raid's name inside the section heading. The name is the
 * switch: underlined like every other view switch, it opens the list of raids. No separate picker row.
 */
import { CHANGE_RAID_TITLE } from "@/components/core/RaidSwitch/RaidSwitch.constants";
import { useRaidSwitch } from "@/components/core/RaidSwitch/RaidSwitch.hooks";
import type {
  IRaidSwitchOptionListProps,
  IRaidSwitchViewProps
} from "@/components/core/RaidSwitch/RaidSwitch.types";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { Popover } from "@/components/ui/Popover/index";
import { Row } from "@/components/ui/Row/index";

function RaidSwitchOptionList({ options }: IRaidSwitchOptionListProps) {
  return options.map((option) => (
    <Row
      key={option.raidId}
      variant='menu'
      on={option.isOn}
      role='option'
      aria-selected={option.isOn}
      onClick={option.onSelect}
    >
      <span>
        <b>{option.name}</b>
        <small>{option.subline}</small>
      </span>
      {option.isOn && <Icon name='tick' />}
    </Row>
  ));
}

export function RaidSwitchView({ view }: IRaidSwitchViewProps) {
  if (view === null) {
    return null;
  }

  if (!view.isSwitchable) {
    return <>{view.name}</>;
  }

  return (
    <span className='relative inline' ref={view.boxRef}>
      <Button
        variant='link'
        aria-haspopup='listbox'
        aria-expanded={view.isOpen}
        title={CHANGE_RAID_TITLE}
        onClick={view.onToggle}
      >
        {view.name}
        <Icon name='chevron' turn='down' />
      </Button>
      {view.isOpen && (
        <Popover as='span' width={360}>
          <span
            className='block min-h-0 overflow-y-auto rounded-xl border border-rule bg-panel p-1.5 text-[14px] font-normal tracking-normal shadow-[0_12px_32px_rgba(0,0,0,.45)]'
            role='listbox'
          >
            <RaidSwitchOptionList options={view.options} />
          </span>
        </Popover>
      )}
    </span>
  );
}

export function RaidSwitch() {
  const view = useRaidSwitch();

  return <RaidSwitchView view={view} />;
}

export { RaidSwitchProvider } from "@/components/core/RaidSwitch/RaidSwitch.context";

export default RaidSwitch;
