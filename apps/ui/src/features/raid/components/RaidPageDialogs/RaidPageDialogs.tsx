import { EndRaidDialog } from "@/components/core/EndRaidDialog/index";

import { AddonDialog } from "@/features/raid/components/AddonDialog/index";
import { CallPlayersDialog } from "@/features/raid/components/CallPlayersDialog/index";
import { CantMakeItDialog } from "@/features/raid/components/CantMakeItDialog/index";
import { ContinueRaidDialog } from "@/features/raid/components/ContinueRaidDialog/index";
import { useRaidPageDialogs } from "@/features/raid/components/RaidPageDialogs/RaidPageDialogs.hooks";
import type { IRaidPageDialogsProps } from "@/features/raid/components/RaidPageDialogs/RaidPageDialogs.types";
import { SplitRaidDialog } from "@/features/raid/components/SplitRaidDialog/index";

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
      {props.isCallOpen && (
        <CallPlayersDialog raid={raid} onClose={props.onCloseCall} />
      )}
      {props.isSplitOpen && (
        <SplitRaidDialog plan={props.plan} onClose={props.onCloseSplit} />
      )}
      {props.isContinueOpen && (
        <ContinueRaidDialog
          raid={raid}
          live={props.live}
          onClose={props.onCloseContinue}
        />
      )}
      {props.isAddonOpen && (
        <AddonDialog
          raid={raid}
          started={hasStarted}
          onClose={props.onCloseAddon}
          onSaved={props.onReportSaved}
        />
      )}
    </>
  );
}

export default RaidPageDialogs;
