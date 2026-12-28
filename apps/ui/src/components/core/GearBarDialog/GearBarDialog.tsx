/*
 * A leader sets the gear this raid asks for: one of the named steps, or none. Players under it are not signed up
 * by their own yes and are told why; whoever is signed up already stays, and the leaders see them listed.
 */
import {
  COPY,
  TITLE_ID
} from "@/components/core/GearBarDialog/GearBarDialog.constants";
import { useGearBarDialog } from "@/components/core/GearBarDialog/GearBarDialog.hooks";
import type {
  IGearBarDialogProps,
  IGearBarDialogViewProps
} from "@/components/core/GearBarDialog/GearBarDialog.types";
import { GearStepPick } from "@/components/core/GearStepPick/index";
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Sub } from "@/components/ui/Sub/index";

export function GearBarDialogView({ view }: IGearBarDialogViewProps) {
  return (
    <Dialog labelledBy={TITLE_ID} onClose={view.onClose}>
      <h2 id={TITLE_ID}>{COPY.title}</h2>
      <Sub place='lead' tone='soft'>
        {view.raidLine}
      </Sub>
      <section className='mb-5 flex-none'>
        <GearStepPick
          steps={view.steps}
          value={view.value}
          onChange={view.onChange}
        />
      </section>
      <p>{COPY.about}</p>
      <p>{COPY.stays}</p>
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

export function GearBarDialog(props: IGearBarDialogProps) {
  const view = useGearBarDialog(props);

  return <GearBarDialogView view={view} />;
}

export default GearBarDialog;
