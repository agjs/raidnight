// Searchable members; each row makes them a helper or a leader.
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Search, SearchInput } from "@/components/ui/Search/index";
import { SetRow } from "@/components/ui/SetRow/index";
import { Sub } from "@/components/ui/Sub/index";
import { Cluster } from "@/components/ui/Toolbar/index";

import {
  COPY,
  TITLE_ID
} from "@/features/lead/components/SettingsAddStaffDialog/SettingsAddStaffDialog.constants";
import { useSettingsAddStaffDialog } from "@/features/lead/components/SettingsAddStaffDialog/SettingsAddStaffDialog.hooks";
import type {
  ISettingsAddStaffDialogProps,
  ISettingsAddStaffDialogViewProps,
  ISettingsAddStaffRowsProps
} from "@/features/lead/components/SettingsAddStaffDialog/SettingsAddStaffDialog.types";
import { SettingsStaffPerson } from "@/features/lead/components/SettingsStaffPerson/index";

function SettingsAddStaffRows({ rows, isPending }: ISettingsAddStaffRowsProps) {
  return rows.map((row) => (
    <SetRow key={row.userId}>
      <SettingsStaffPerson person={row.person} />
      <Cluster>
        <Button
          variant='steel'
          size='small'
          disabled={isPending}
          onClick={row.onHelper}
        >
          <Icon name='layers' />
          {COPY.helper}
        </Button>
        <Button
          variant='steel'
          size='small'
          disabled={isPending}
          onClick={row.onLeader}
        >
          <Icon name='crown' />
          {COPY.leader}
        </Button>
      </Cluster>
    </SetRow>
  ));
}

export function SettingsAddStaffDialogView({
  view
}: ISettingsAddStaffDialogViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{COPY.title}</h2>
      <Sub place='lead' tone='soft'>
        {COPY.subtitle}
      </Sub>
      <div className='mt-1 flex-none'>
        <Search>
          <Icon name='search' />
          <SearchInput
            type='search'
            value={view.query}
            placeholder={COPY.searchPlaceholder}
            aria-label={COPY.searchLabel}
            onChange={view.onQueryChange}
          />
        </Search>
      </div>
      <div className='mx-[-8px] mt-3.5 mb-0 max-h-none min-h-0 flex-auto overflow-auto px-2 py-0'>
        {view.isEmpty && <p className='text-dim'>{COPY.noMatch}</p>}
        <SettingsAddStaffRows rows={view.rows} isPending={view.isPending} />
      </div>
      <DrawerFoot>
        <Button variant='steel' onClick={view.onClose}>
          <Icon name='close' />
          {COPY.close}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function SettingsAddStaffDialog(props: ISettingsAddStaffDialogProps) {
  const view = useSettingsAddStaffDialog(props);

  return <SettingsAddStaffDialogView view={view} />;
}

export default SettingsAddStaffDialog;
