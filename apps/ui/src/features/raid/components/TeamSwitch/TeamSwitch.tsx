/*
 * A raid in two teams: both side by side, or the page of one. Each team is a raid of its own, with its own line-up,
 * loot and reserves, so the two pages are two addresses.
 */
import { Icon } from "@/components/ui/Icon/index";
import { Seg, SegButton } from "@/components/ui/Seg/index";

import { COPY } from "@/features/raid/components/TeamSwitch/TeamSwitch.constants";
import { useTeamSwitch } from "@/features/raid/components/TeamSwitch/TeamSwitch.hooks";
import type { ITeamSwitchProps } from "@/features/raid/components/TeamSwitch/TeamSwitch.types";

export function TeamSwitch(props: ITeamSwitchProps) {
  const options = useTeamSwitch(props);
  const buttons = options.map((option) => (
    <SegButton
      key={option.label}
      on={option.isOn}
      aria-pressed={option.isOn}
      onClick={option.onSelect}
    >
      <Icon name={option.icon} />
      {option.label}
    </SegButton>
  ));

  return (
    <div className='mb-5 flex'>
      <Seg aria-label={COPY.label}>{buttons}</Seg>
    </div>
  );
}

export default TeamSwitch;
