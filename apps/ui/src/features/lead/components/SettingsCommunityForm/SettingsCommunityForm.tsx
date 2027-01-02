/**
 * The community page card (admins only): what the community says about itself, its Discord
 * server, and whether it is listed for everyone.
 */
import { Suspense, lazy } from "react";

import { Crest } from "@/components/core/Crest/index";
import { Button, LinkButton } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Card } from "@/components/ui/Card/index";
import {
  Field,
  FieldGroup,
  FieldHint,
  Input
} from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";
import { Seg, SegButton } from "@/components/ui/Seg/index";
import {
  SetHint,
  SetName,
  SetRow,
  SetText
} from "@/components/ui/SetRow/index";
import { Tile } from "@/components/ui/Tile/index";
import { Toolbar, ToolbarTools } from "@/components/ui/Toolbar/index";

import { SettingsCloseCommunity } from "@/features/lead/components/SettingsCloseCommunity/index";
import {
  ABOUT_MAX_LENGTH,
  COPY
} from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.constants";
import { useSettingsCommunityForm } from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.hooks";
import type {
  ICrestOptionView,
  ISettingsCommunityFormProps,
  ISettingsCommunityFormViewProps
} from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.types";

const RichTextEditor = lazy(
  () => import("@/components/core/RichTextEditor/RichTextEditor")
);

// .crest-pick: the crest grid
const CREST_PICK =
  "grid grid-cols-[repeat(8,52px)] gap-1.5 mt-2 max-[560px]:grid-cols-[repeat(4,52px)]";

function SettingsCrestPicker({ options }: { options: ICrestOptionView[] }) {
  return (
    <div className='mt-3.5'>
      <FieldGroup>
        {COPY.crest}
        <div
          className={CREST_PICK}
          role='radiogroup'
          aria-label={COPY.crestAria}
        >
          <SettingsCrestOptions options={options} />
        </div>
      </FieldGroup>
    </div>
  );
}

function SettingsCrestOptions({ options }: { options: ICrestOptionView[] }) {
  return options.map((option) => (
    <Tile
      key={option.key}
      variant='crest'
      on={option.selected}
      role='radio'
      aria-checked={option.selected}
      title={option.name}
      aria-label={option.name}
      onClick={option.onSelect}
    >
      <Crest crest={option.key} size={44} />
    </Tile>
  ));
}

export function SettingsCommunityFormView({
  view
}: ISettingsCommunityFormViewProps) {
  return (
    <Card gap='md'>
      <Toolbar>
        <Cap as='h3' lead='section'>
          {view.title}
        </Cap>
        <ToolbarTools>
          <LinkButton variant='quiet' size='small' to={view.viewHref}>
            <Icon name='open' />
            {COPY.viewPage}
          </LinkButton>
          <Button variant='quiet' size='small' onClick={view.onRequestClose}>
            <Icon name='close' />
            {COPY.closeCommunity}
          </Button>
          <Button
            size='small'
            disabled={view.isSaveDisabled}
            onClick={view.onSave}
          >
            <Icon name='tick' />
            {view.saveLabel}
          </Button>
        </ToolbarTools>
      </Toolbar>
      <Field>
        {COPY.name}
        <Input value={view.name} maxLength={40} onChange={view.onNameChange} />
        {view.isRenamed && <FieldHint>{COPY.renameHint}</FieldHint>}
      </Field>
      {view.crestOptions !== undefined && (
        <SettingsCrestPicker options={view.crestOptions} />
      )}
      <div className='mt-3.5'>
        <FieldGroup>
          {view.aboutLabel}
          <Suspense fallback={null}>
            <RichTextEditor
              initial={view.aboutDoc}
              label={view.aboutLabel}
              placeholder={COPY.aboutPlaceholder}
              maxLength={ABOUT_MAX_LENGTH}
              size='field'
              onChange={view.onAboutChange}
            />
          </Suspense>
        </FieldGroup>
      </div>
      <div className='mt-3.5'>
        <Field>
          {COPY.discordLabel}
          <Input
            value={view.discordUrl}
            maxLength={200}
            placeholder={COPY.discordPlaceholder}
            onChange={view.onDiscordUrlChange}
          />
        </Field>
      </div>
      <div className='mt-3.5'>
        <Field>
          {COPY.gameInviteLabel}
          <Input
            value={view.gameInvite}
            maxLength={300}
            placeholder={COPY.gameInvitePlaceholder}
            onChange={view.onGameInviteChange}
          />
          <FieldHint>{COPY.gameInviteHint}</FieldHint>
        </Field>
      </div>
      <div className='mt-2.5'>
        <SetRow>
          <SetText>
            <SetName>{COPY.visibility}</SetName>
            <SetHint>{view.visibilityNote}</SetHint>
          </SetText>
          <Seg aria-label={COPY.visibility}>
            <SegButton
              on={view.isPrivateSelected}
              size='small'
              aria-pressed={view.isPrivateSelected}
              onClick={view.onMakePrivate}
            >
              {COPY.privateChoice}
            </SegButton>
            <SegButton
              on={view.isPublicSelected}
              size='small'
              aria-pressed={view.isPublicSelected}
              onClick={view.onMakePublic}
            >
              {COPY.publicChoice}
            </SegButton>
          </Seg>
        </SetRow>
      </div>
      {view.closeDialog !== undefined && (
        <SettingsCloseCommunity view={view.closeDialog} />
      )}
    </Card>
  );
}

export function SettingsCommunityForm({
  initial
}: ISettingsCommunityFormProps) {
  const view = useSettingsCommunityForm(initial);

  return <SettingsCommunityFormView view={view} />;
}

export default SettingsCommunityForm;
