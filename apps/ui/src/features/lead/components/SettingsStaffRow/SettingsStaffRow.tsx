// One person in the staff list: a read-only role for most, or the role choices for an admin.
import { Icon } from "@/components/ui/Icon/index";
import { Mark } from "@/components/ui/Mark/index";
import { Seg, SegButton } from "@/components/ui/Seg/index";
import { SetRow } from "@/components/ui/SetRow/index";

import { SettingsStaffPerson } from "@/features/lead/components/SettingsStaffPerson/index";
import { useSettingsStaffRow } from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.hooks";
import type {
  ISettingsRoleOptionsProps,
  ISettingsStaffRowProps,
  ISettingsStaffRowViewProps
} from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.types";

function SettingsRoleOptions({
  options,
  isPending
}: ISettingsRoleOptionsProps) {
  return options.map((option) => (
    <SegButton
      key={option.role}
      on={option.selected}
      aria-pressed={option.selected}
      disabled={isPending}
      onClick={option.onSelect}
    >
      <Icon name={option.icon} />
      {option.word}
    </SegButton>
  ));
}

export function SettingsStaffRowView({ view }: ISettingsStaffRowViewProps) {
  if (!view.canChangeRole) {
    return (
      <SetRow>
        <SettingsStaffPerson person={view.person} />
        <Mark>{view.readOnlyWord}</Mark>
      </SetRow>
    );
  }

  return (
    <SetRow>
      <SettingsStaffPerson person={view.person} />
      <Seg aria-label={view.groupLabel}>
        <SettingsRoleOptions
          options={view.options}
          isPending={view.isPending}
        />
      </Seg>
    </SetRow>
  );
}

export function SettingsStaffRow(props: ISettingsStaffRowProps) {
  const view = useSettingsStaffRow(props);

  return <SettingsStaffRowView view={view} />;
}

export default SettingsStaffRow;
