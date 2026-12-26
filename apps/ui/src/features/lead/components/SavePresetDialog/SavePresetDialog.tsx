import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Field, Input } from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";
import { Sub } from "@/components/ui/Sub/index";

import {
  COPY,
  NAME_MAX_LENGTH,
  TITLE_ID
} from "@/features/lead/components/SavePresetDialog/SavePresetDialog.constants";
import { useSavePresetDialog } from "@/features/lead/components/SavePresetDialog/SavePresetDialog.hooks";
import type {
  ISavePresetDialogProps,
  ISavePresetDialogViewProps
} from "@/features/lead/components/SavePresetDialog/SavePresetDialog.types";

export function SavePresetDialogView({ view }: ISavePresetDialogViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{COPY.title}</h2>
      <Sub place='lead' tone='soft'>
        {COPY.subtitle}
      </Sub>
      <Field>
        {COPY.nameLabel}
        <Input
          maxLength={NAME_MAX_LENGTH}
          placeholder={COPY.placeholder}
          autoComplete='off'
          autoFocus
          value={view.name}
          onChange={view.onNameChange}
        />
      </Field>
      <DrawerFoot>
        <Button disabled={view.isSaveDisabled} onClick={view.onSave}>
          <Icon name='tick' />
          {COPY.save}
        </Button>
        <Button variant='steel' onClick={view.onClose}>
          <Icon name='close' />
          {COPY.cancel}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export function SavePresetDialog(props: ISavePresetDialogProps) {
  const view = useSavePresetDialog(props);

  return <SavePresetDialogView view={view} />;
}

export default SavePresetDialog;
