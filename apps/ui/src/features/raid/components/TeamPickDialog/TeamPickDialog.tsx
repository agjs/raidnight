/*
 * Who takes a place in a team: the players without a team first, then those of the other team, then the members who
 * have not signed up. One press puts them there.
 */
import { Cap } from "@/components/ui/Cap/index";
import { Dialog } from "@/components/ui/Dialog/index";
import { Icon, RoleIcon } from "@/components/ui/Icon/index";
import { Row, RowMeta, RowName, RowText } from "@/components/ui/Row/index";
import { Search, SearchInput } from "@/components/ui/Search/index";

import {
  COPY,
  TITLE_ID
} from "@/features/raid/components/TeamPickDialog/TeamPickDialog.constants";
import { useTeamPickDialog } from "@/features/raid/components/TeamPickDialog/TeamPickDialog.hooks";
import type {
  ITeamPickDialogProps,
  ITeamPickDialogViewProps,
  ITeamPickSectionView
} from "@/features/raid/components/TeamPickDialog/TeamPickDialog.types";

function PickSection({ section }: { section: ITeamPickSectionView }) {
  const rows = section.rows.map((row) => (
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
    <section className='mb-5'>
      <Cap as='h3' gap='xs'>
        {section.title}
      </Cap>
      {rows}
    </section>
  );
}

export function TeamPickDialogView({
  view,
  onClose
}: ITeamPickDialogViewProps) {
  const sections = view.sections.map((section) => (
    <PickSection key={section.title} section={section} />
  ));

  return (
    <Dialog labelledBy={TITLE_ID} onClose={onClose}>
      <h2 id={TITLE_ID}>{view.title}</h2>
      <div className='mb-4 flex'>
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
      {view.note !== null && (
        <p className='m-0 py-3 text-[14px] text-dim' role='status'>
          {view.note}
        </p>
      )}
      {sections}
      <p className='m-0 text-[13px] text-dim'>{COPY.told}</p>
    </Dialog>
  );
}

export function TeamPickDialog(props: ITeamPickDialogProps) {
  const view = useTeamPickDialog(props);

  return <TeamPickDialogView view={view} onClose={props.onClose} />;
}

export default TeamPickDialog;
