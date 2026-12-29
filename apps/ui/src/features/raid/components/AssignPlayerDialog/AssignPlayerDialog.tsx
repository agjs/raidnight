/*
 * A leader fills an open place with a member who has not signed up: the members who can play there, a box to
 * find one by name, and one press to sign them up. The player is told, and can still say no.
 */
import { Dialog } from "@/components/ui/Dialog/index";
import { Icon, RoleIcon } from "@/components/ui/Icon/index";
import { Row, RowMeta, RowName, RowText } from "@/components/ui/Row/index";
import { Search, SearchInput } from "@/components/ui/Search/index";
import {
  SetHint,
  SetName,
  SetRow,
  SetText
} from "@/components/ui/SetRow/index";
import { Sub } from "@/components/ui/Sub/index";
import { Switch } from "@/components/ui/Switch/index";

import {
  COPY,
  TITLE_ID
} from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog.constants";
import { useAssignPlayerDialog } from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog.hooks";
import type {
  IAssignPlayerDialogProps,
  IAssignPlayerDialogViewProps
} from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog.types";

export function AssignPlayerDialogView({ view }: IAssignPlayerDialogViewProps) {
  const rows = view.rows.map((row) => (
    <Row key={row.id} variant='list' onClick={row.onSelect}>
      <span className='flex size-[30px] flex-none items-center justify-center rounded-full bg-card-raised text-fg-soft [&>svg]:size-[16px]'>
        <RoleIcon role={row.role} />
      </span>
      <RowText>
        <RowName>{row.name}</RowName>
        <RowMeta>{row.meta}</RowMeta>
      </RowText>
    </Row>
  ));

  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{COPY.title}</h2>
      <Sub place='lead' tone='soft'>
        {view.placeLine}
      </Sub>
      <div className='mb-3 flex'>
        <Search>
          <Icon name='search' />
          <SearchInput
            type='search'
            data-autofocus
            aria-label={COPY.search}
            placeholder={COPY.search}
            value={view.query}
            onChange={view.onQueryChange}
          />
        </Search>
      </div>
      <SetRow>
        <SetText>
          <SetName>{COPY.tentative}</SetName>
          <SetHint>{COPY.tentativeHint}</SetHint>
        </SetText>
        <Switch
          on={view.isTentative}
          role='switch'
          aria-checked={view.isTentative}
          aria-label={COPY.tentative}
          onClick={view.onToggleTentative}
        >
          <i />
        </Switch>
      </SetRow>
      <p className='m-0 mt-3 mb-2 text-[13px] text-dim'>{COPY.told}</p>
      {view.note !== null && (
        <p className='m-0 py-3 text-[14px] text-dim' role='status'>
          {view.note}
        </p>
      )}
      <div>{rows}</div>
    </Dialog>
  );
}

export function AssignPlayerDialog(props: IAssignPlayerDialogProps) {
  const view = useAssignPlayerDialog(props);

  return <AssignPlayerDialogView view={view} />;
}

export default AssignPlayerDialog;
