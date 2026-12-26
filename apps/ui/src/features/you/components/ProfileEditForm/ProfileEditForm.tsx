/**
 * The form behind "Edit profile" and "Add a character": one heading bar with Cancel and Save, the character, and on an
 * existing profile the cover, the about lines and the professions.
 */
import { CharacterStep } from "@/components/core/CharacterStep/index";
import { Button } from "@/components/ui/Button/index";
import { Field, Input, Textarea } from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";
import { Sub } from "@/components/ui/Sub/index";
import { ToolbarTools } from "@/components/ui/Toolbar/index";

import { CoverPicker } from "@/features/you/components/CoverPicker/index";
import { ProfessionPicker } from "@/features/you/components/ProfessionPicker/index";
import { COPY } from "@/features/you/components/ProfileEditForm/ProfileEditForm.constants";
import { useProfileEditForm } from "@/features/you/components/ProfileEditForm/ProfileEditForm.hooks";
import type {
  IProfileEditFormProps,
  IProfileEditFormView,
  IProfileEditFormViewProps,
  IProfileExtrasView
} from "@/features/you/components/ProfileEditForm/ProfileEditForm.types";

const BAR =
  "flex flex-wrap items-end justify-between gap-x-6 gap-y-3 !m-0 !mb-2 sticky top-0 z-[5] py-3.5 bg-page border-b border-hairline";
const H1 = "m-0 text-[34px] font-semibold tracking-[-0.035em] text-fg";
const PF_SEC =
  "mt-[34px] mb-3.5 text-[20px] font-semibold tracking-[-0.01em] text-fg";
const PF_CAP = "ml-2 text-[12px] font-semibold tracking-[.04em] text-dim";
const FORM = "grid gap-3.5 max-w-[560px]";

export function ProfileEditFormView({ view }: IProfileEditFormViewProps) {
  return (
    <div>
      <div className={BAR}>
        <div>
          <h1 className={H1}>{view.title}</h1>
          <Sub place='under'>{view.subtitle}</Sub>
        </div>
        <ToolbarTools>
          <Button variant='steel' onClick={view.onCancel}>
            <Icon name='close' />
            {COPY.cancel}
          </Button>
          <Button disabled={view.isBusy} onClick={view.onSave}>
            <Icon name='tick' />
            {view.saveLabel}
          </Button>
        </ToolbarTools>
      </div>
      <h2 className={PF_SEC}>{view.characterHeading}</h2>
      <CharacterStep
        draft={view.draft}
        onChange={view.onCharacterChange}
        specs={view.specs}
      />
      {view.extras !== null && <ProfileExtras extras={view.extras} />}
    </div>
  );
}

function ProfileExtras({ extras }: { extras: IProfileExtrasView }) {
  return (
    <>
      <h2 className={PF_SEC}>
        {COPY.coverHeading} <span className={PF_CAP}>{COPY.coverCaption}</span>
      </h2>
      <CoverPicker covers={extras.covers} />
      <h2 className={PF_SEC}>
        {COPY.aboutHeading} <span className={PF_CAP}>{COPY.optional}</span>
      </h2>
      <div className={FORM}>
        <Field>
          {COPY.nameLabel}
          <Input
            value={extras.realName}
            maxLength={40}
            placeholder={COPY.namePlaceholder}
            onChange={extras.onRealNameChange}
          />
        </Field>
        <Field>
          {COPY.aboutLabel}
          <Textarea
            value={extras.about}
            maxLength={280}
            rows={3}
            placeholder={COPY.aboutPlaceholder}
            onChange={extras.onAboutChange}
          />
        </Field>
      </div>
      <h2 className={PF_SEC}>
        {COPY.professionsHeading}{" "}
        <span className={PF_CAP}>{extras.professionsCaption}</span>
      </h2>
      <ProfessionPicker professions={extras.professions} />
    </>
  );
}

export function ProfileEditForm(props: IProfileEditFormProps) {
  const view: IProfileEditFormView = useProfileEditForm(props);

  return <ProfileEditFormView view={view} />;
}

export default ProfileEditForm;
