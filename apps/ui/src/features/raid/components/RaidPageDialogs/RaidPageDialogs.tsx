import { EndRaidDialog } from "@/components/core/EndRaidDialog/index";
import { GearBarDialog } from "@/components/core/GearBarDialog/index";

import { AddonDialog } from "@/features/raid/components/AddonDialog/index";
import { CantMakeItDialog } from "@/features/raid/components/CantMakeItDialog/index";
import { useRaidPageDialogs } from "@/features/raid/components/RaidPageDialogs/RaidPageDialogs.hooks";
import type { IRaidPageDialogsProps } from "@/features/raid/components/RaidPageDialogs/RaidPageDialogs.types";

export function RaidPageDialogs(props: IRaidPageDialogsProps) {
  const { raid } = props;
  const { hasStarted } = useRaidPageDialogs(props);

  return (
    <>
      {props.isCantOpen && (
        <CantMakeItDialog raid={raid} onClose={props.onCloseCant} />
      )}
      {props.isEndOpen && (
        <EndRaidDialog raid={raid} onClose={props.onCloseEnd} />
      )}
      {props.isAddonOpen && (
        <AddonDialog
          raid={raid}
          started={hasStarted}
          onClose={props.onCloseAddon}
          onSaved={props.onReportSaved}
        />
      )}
      {props.isGearOpen && (
        <GearBarDialog
          raid={raid}
          current={props.gearScore}
          onClose={props.onCloseGear}
        />
      )}
    </>
  );
}

export default RaidPageDialogs;
