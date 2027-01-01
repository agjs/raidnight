/*
 * Applying to a community: the character, what they can play, the evenings that suit them and a few words of their
 * own. Someone new to Raid Night makes their character here first.
 */
import { Suspense, lazy } from "react";

import { CharacterStep } from "@/components/core/CharacterStep/index";
import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerFoot, DrawerHead } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row, RowMeta, RowName, RowText } from "@/components/ui/Row/index";
import { Chip } from "@/components/ui/Seg/index";
import { Sub } from "@/components/ui/Sub/index";

import {
  APPLY_ICON_SIZE,
  APPLY_MAX_LENGTH,
  COPY
} from "@/features/communities/components/Apply/Apply.constants";
import {
  useApply,
  useApplyCharacter,
  useApplyForm
} from "@/features/communities/components/Apply/Apply.hooks";
import type {
  IApplyCharacterProps,
  IApplyChoice,
  IApplyFormProps,
  IApplyFormView,
  IApplyProps,
  IApplyView
} from "@/features/communities/components/Apply/Apply.types";

const RichTextEditor = lazy(
  () => import("@/components/core/RichTextEditor/RichTextEditor")
);

function ErrorLine({ text }: { text: string | null }) {
  return text === null ? null : (
    <p role='alert' className='mt-0 mb-4 text-bad'>
      {text}
    </p>
  );
}

function ApplyCharacter(props: IApplyCharacterProps) {
  const form = useApplyCharacter(props);

  return (
    <>
      <Cap as='h3' gap='md'>
        {COPY.whoFirst}
      </Cap>
      {/* a container, so the step lays itself out for the drawer and not for the window */}
      <div className='@container mb-6'>
        <CharacterStep
          draft={form.draft}
          specs={props.specs}
          onChange={form.setDraft}
          onReady={form.setIsReady}
        />
      </div>
      {form.isReady && (
        <>
          <DrawerFoot>
            <Button disabled={form.isSaveDisabled} onClick={form.onSave}>
              {COPY.continue}
            </Button>
            {form.error !== null && (
              <span role='status' className='text-[14px] text-muted'>
                {form.error}
              </span>
            )}
          </DrawerFoot>
        </>
      )}
    </>
  );
}

function ApplyAs({ view }: { view: IApplyFormView }) {
  if (view.choices !== null) {
    const rows = view.choices.map((row) => (
      <Row key={row.id} variant='radio' on={row.isOn} onClick={row.onPick}>
        <ClassIcon cls={row.character.cls} />
        <RowText>
          <RowName>{row.name}</RowName>
          <RowMeta>{row.line}</RowMeta>
        </RowText>
      </Row>
    ));

    return (
      <div role='radiogroup' aria-label={COPY.character}>
        {rows}
      </div>
    );
  }

  return (
    <div className='flex items-center gap-3 border-y border-hairline py-3'>
      <ClassIcon cls={view.picked.character.cls} size={APPLY_ICON_SIZE} />
      <span className='min-w-0 flex-1'>
        <b
          className='block text-[17px] [overflow-wrap:anywhere]'
          style={{ color: view.picked.colour }}
        >
          {view.picked.name}
        </b>
        <span className='text-[14px] text-muted'>{view.picked.line}</span>
      </span>
      {view.onChange !== null && (
        <Button variant='quiet' size='small' onClick={view.onChange}>
          {COPY.change}
        </Button>
      )}
    </div>
  );
}

function Choices<T extends string | number>({
  label,
  choices
}: {
  label: string;
  choices: IApplyChoice<T>[];
}) {
  const chips = choices.map((choice) => (
    <Chip
      key={choice.value}
      on={choice.isOn}
      aria-pressed={choice.isOn}
      onClick={choice.onToggle}
    >
      {choice.label}
    </Chip>
  ));

  return (
    <>
      <Cap as='h3' gap='md' lead='section'>
        {label}
      </Cap>
      <div role='group' aria-label={label} className='flex flex-wrap gap-1.5'>
        {chips}
      </div>
    </>
  );
}

function ApplyForm(props: IApplyFormProps) {
  const view = useApplyForm(props);

  if (view === null) {
    return null;
  }

  return (
    <>
      <ApplyAs view={view} />
      <div className='my-6'>
        <Choices label={COPY.canPlay} choices={view.groups} />
        <Choices label={COPY.evenings} choices={view.evenings} />
        {view.eveningsNote !== null && (
          <p role='status' className='mt-2.5 mb-0 text-muted'>
            {view.eveningsNote}
          </p>
        )}
        <Cap as='h3' gap='md' lead='section'>
          {COPY.about}{" "}
          <span className='ml-2 font-bold tracking-[.08em] text-dim'>
            {COPY.optional}
          </span>
        </Cap>
        <Suspense fallback={null}>
          <RichTextEditor
            initial={null}
            label={COPY.about}
            placeholder={COPY.aboutPlaceholder}
            maxLength={APPLY_MAX_LENGTH}
            size='field'
            onChange={view.onMessage}
          />
        </Suspense>
        <p className='mt-5 mb-0 text-[14px] text-muted'>{COPY.note}</p>
      </div>
      <ErrorLine text={view.error} />
      <DrawerFoot>
        <Button disabled={view.isSending} onClick={view.onSend}>
          <Icon name='tick' />
          {COPY.send}
        </Button>
        <Button variant='steel' onClick={props.onClose}>
          {COPY.close}
        </Button>
      </DrawerFoot>
    </>
  );
}

function ApplyBody({
  view,
  community,
  onSent,
  onClose
}: IApplyProps & { view: IApplyView; onSent: () => void }) {
  if (view.kind === "loading") {
    return null;
  }

  if (view.kind === "sent") {
    return (
      <>
        <p role='status' className='mt-0 mb-5 text-[16px]'>
          {COPY.sent}
        </p>
        <div>
          <Button variant='steel' onClick={onClose}>
            {COPY.back}
          </Button>
        </div>
      </>
    );
  }

  if (view.kind === "character") {
    return <ApplyCharacter start={view.start} specs={view.specs} />;
  }

  return (
    <ApplyForm
      community={community}
      characters={view.characters}
      specs={view.specs}
      onSent={onSent}
      onClose={onClose}
    />
  );
}

export function Apply({ community, onClose }: IApplyProps) {
  const { view, onSent } = useApply(community.you === "asked");

  return (
    <Dialog labelledBy='apply-title' onClose={onClose}>
      <DrawerHead>
        <div>
          <h2 id='apply-title'>{COPY.title}</h2>
          <Sub place='under'>{community.name}</Sub>
        </div>
      </DrawerHead>
      <ApplyBody
        view={view}
        community={community}
        onSent={onSent}
        onClose={onClose}
      />
    </Dialog>
  );
}

export default Apply;
