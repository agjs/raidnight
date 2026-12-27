// Leaders and helpers. Admins change roles here; leaders see the list only.
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Card } from "@/components/ui/Card/index";
import { Icon } from "@/components/ui/Icon/index";

import { SettingsAddStaffDialog } from "@/features/lead/components/SettingsAddStaffDialog/index";
import { COPY } from "@/features/lead/components/SettingsStaff/SettingsStaff.constants";
import { useSettingsStaff } from "@/features/lead/components/SettingsStaff/SettingsStaff.hooks";
import type {
  ISettingsStaffProps,
  ISettingsStaffRowsProps,
  ISettingsStaffViewProps
} from "@/features/lead/components/SettingsStaff/SettingsStaff.types";
import { SettingsStaffRow } from "@/features/lead/components/SettingsStaffRow/index";

function SettingsStaffRows({ people, admin }: ISettingsStaffRowsProps) {
  return people.map((person) => (
    <SettingsStaffRow key={person.userId} person={person} admin={admin} />
  ));
}

export function SettingsStaffView({ view }: ISettingsStaffViewProps) {
  if (view === undefined) {
    return null;
  }

  return (
    <Card gap='md'>
      <div className='mb-3 flex flex-wrap items-center justify-between gap-3'>
        <Cap as='h3'>{COPY.title}</Cap>
        {view.isAdmin && (
          <Button variant='steel' size='small' onClick={view.onOpenAdd}>
            <Icon name='add' />
            {COPY.addLabel}
          </Button>
        )}
      </div>
      <SettingsStaffRows people={view.people} admin={view.isAdmin} />
      {view.isEmpty && <p className='text-dim'>{COPY.empty}</p>}
      {view.adding && <SettingsAddStaffDialog onClose={view.onCloseAdd} />}
    </Card>
  );
}

export function SettingsStaff(props: ISettingsStaffProps) {
  const view = useSettingsStaff(props);

  return <SettingsStaffView view={view} />;
}

export default SettingsStaff;
