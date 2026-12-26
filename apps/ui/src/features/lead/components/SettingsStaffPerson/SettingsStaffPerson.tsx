// A player in a list: class emblem, name in the class colour, class underneath. The name opens their profile.
import { ClassIcon } from "@/components/core/ClassIcon/index";
import { PlayerLink } from "@/components/core/PlayerLink/index";
import { Who, WhoLine, WhoName } from "@/components/ui/Who/index";

import { useSettingsStaffPerson } from "@/features/lead/components/SettingsStaffPerson/SettingsStaffPerson.hooks";
import type {
  ISettingsStaffPersonProps,
  ISettingsStaffPersonViewProps
} from "@/features/lead/components/SettingsStaffPerson/SettingsStaffPerson.types";

export function SettingsStaffPersonView({
  view
}: ISettingsStaffPersonViewProps) {
  return (
    <Who
      grow
      picture={
        view.cls !== undefined ? (
          <ClassIcon cls={view.cls} size={30} />
        ) : (
          <span className='h-[30px] w-[30px] flex-none rounded-full bg-card-raised' />
        )
      }
    >
      <WhoName>
        {view.characterId !== undefined ? (
          <PlayerLink name={view.name} characterId={view.characterId} />
        ) : (
          view.name
        )}
      </WhoName>
      <WhoLine>{view.clsLabel}</WhoLine>
    </Who>
  );
}

export function SettingsStaffPerson(props: ISettingsStaffPersonProps) {
  const view = useSettingsStaffPerson(props);

  return <SettingsStaffPersonView view={view} />;
}

export default SettingsStaffPerson;
