/*
 * Where a leader chooses which classes and roles the community looks for, and whether their own character stands on
 * its page as the one to whisper.
 */
import { Navigate } from "react-router-dom";

import { cn } from "@/lib/classnames/cn";
import { GROUP_NAME, ROLE_GROUPS } from "@/lib/game/specs";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Button, LinkButton } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Seg, SegButton } from "@/components/ui/Seg/index";
import {
  SetHint,
  SetName,
  SetRow,
  SetText
} from "@/components/ui/SetRow/index";
import { Switch } from "@/components/ui/Switch/index";
import { Cluster } from "@/components/ui/Toolbar/index";

import { GROUP_ICON } from "@/features/communities/Communities.constants";
import {
  COPY,
  ROW_CLASS
} from "@/features/communities/components/Recruiting/Recruiting.constants";
import {
  useRecruitingForm,
  useRecruitingPage,
  useSavedRecruiting
} from "@/features/communities/components/Recruiting/Recruiting.hooks";
import type {
  IRecruitingCell,
  IRecruitingFormProps,
  IRecruitingFormView,
  IRecruitingRow
} from "@/features/communities/components/Recruiting/Recruiting.types";

function LevelCell({ cell }: { cell: IRecruitingCell }) {
  if (cell.options === null) {
    return <span className='max-[900px]:hidden' />;
  }

  const options = cell.options.map((option) => (
    <SegButton
      key={option.label}
      size='small'
      on={option.isOn}
      aria-pressed={option.isOn}
      onClick={option.onPick}
    >
      {option.label}
    </SegButton>
  ));

  return (
    <div className='flex items-center justify-between gap-3'>
      <span className='hidden items-center gap-1.5 text-[14px] text-muted max-[900px]:flex'>
        <Icon name={GROUP_ICON[cell.group]} size={14} tone='brass' />
        {cell.role}
      </span>
      <Seg aria-label={cell.label}>{options}</Seg>
    </div>
  );
}

/** The roles over their columns. On a phone each choice names its own role instead. */
function RoleHeadings() {
  const headings = ROLE_GROUPS.map((group) => (
    <span
      key={group}
      className='flex items-center gap-1.5 text-[14px] font-bold text-fg-soft'
    >
      <Icon name={GROUP_ICON[group]} size={14} tone='brass' />
      {GROUP_NAME[group]}
    </span>
  ));

  return (
    <div className={cn(ROW_CLASS, "max-[900px]:hidden")} aria-hidden='true'>
      <span />
      {headings}
    </div>
  );
}

function ClassRow({ row }: { row: IRecruitingRow }) {
  const cells = row.cells.map((cell) => (
    <LevelCell key={cell.group} cell={cell} />
  ));

  return (
    <div className={ROW_CLASS}>
      <b className='flex items-center gap-2.5' style={{ color: row.colour }}>
        <ClassIcon cls={row.cls} size={30} />
        {row.cls}
      </b>
      {cells}
    </div>
  );
}

function ContactRow({ view }: { view: IRecruitingFormView }) {
  const { contact } = view;

  return (
    <SetRow>
      <SetText>
        <SetName>{COPY.contactTitle}</SetName>
        <SetHint>
          {contact.you === null
            ? COPY.contactNobody
            : `${COPY.contactBefore} ${contact.you} ${COPY.contactAfter}`}
          {contact.other !== null && ` ${COPY.contactOther} ${contact.other}.`}
        </SetHint>
      </SetText>
      <Switch
        on={contact.isOn}
        disabled={contact.isDisabled}
        role='switch'
        aria-checked={contact.isOn}
        aria-label={COPY.contactTitle}
        onClick={contact.onToggle}
      >
        <i />
      </Switch>
    </SetRow>
  );
}

export function RecruitingForm({ saved }: IRecruitingFormProps) {
  const view = useRecruitingForm(saved);
  const rows = view.rows.map((row) => <ClassRow key={row.cls} row={row} />);

  return (
    <>
      {view.shortText !== null && (
        <p className='mt-0 mb-5 text-fg-soft'>
          {COPY.shortOf} <b className='text-fg'>{view.shortText}</b>.
        </p>
      )}
      <RoleHeadings />
      <div className='mb-6 border-t border-rule'>{rows}</div>
      <ContactRow view={view} />
      <div className='mt-6 mb-10'>
        <Cluster>
          <Button disabled={view.isSaveDisabled} onClick={view.onSave}>
            <Icon name='tick' />
            {COPY.save}
          </Button>
          <LinkButton variant='quiet' to={view.pagePath}>
            <Icon name='open' />
            {COPY.viewPage}
          </LinkButton>
        </Cluster>
      </div>
    </>
  );
}

function SavedRecruiting() {
  const saved = useSavedRecruiting();

  return saved === undefined ? null : <RecruitingForm saved={saved} />;
}

export function Recruiting() {
  const page = useRecruitingPage();

  if (!page.isLoaded) {
    return null;
  }

  if (!page.canChoose) {
    return <Navigate to='/raid' replace />;
  }

  return (
    <>
      <div className='mt-4 mb-6 max-w-[680px]'>
        <Cap gap='sm'>{page.communityName}</Cap>
        <h1 className='m-0 text-[38px] leading-[1.08] tracking-[-.04em] max-[720px]:text-[30px]'>
          {COPY.title}
        </h1>
        <p className='mt-2.5 mb-0 text-muted'>{COPY.lead}</p>
      </div>
      <SavedRecruiting />
    </>
  );
}

export default Recruiting;
