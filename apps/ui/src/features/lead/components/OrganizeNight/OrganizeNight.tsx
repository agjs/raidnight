// Step 4: the night of the raid. Cancel it before it starts, with the players told, or end it once it is played.
import { EndRaidDialog } from "@/components/core/EndRaidDialog/index";

import { CancelRaidDialog } from "@/features/lead/components/CancelRaidDialog/index";
import { SECTION_TITLES } from "@/features/lead/components/Organize/Organize.constants";
import { OrganizeActions } from "@/features/lead/components/OrganizeActions/index";
import { useOrganizeNight } from "@/features/lead/components/OrganizeNight/OrganizeNight.hooks";
import type { IOrganizeNightProps } from "@/features/lead/components/OrganizeNight/OrganizeNight.types";
import { OrganizeSection } from "@/features/lead/components/OrganizeSection/index";

export function OrganizeNight(props: IOrganizeNightProps) {
  const view = useOrganizeNight(props);

  return (
    <OrganizeSection
      n={4}
      title={SECTION_TITLES.night}
      state={view.state}
      how={null}
    >
      <OrganizeActions actions={view.actions} />
      {view.endRaid !== null && (
        <EndRaidDialog raid={view.endRaid} onClose={view.onCloseEnd} />
      )}
      {view.cancelRaid !== null && (
        <CancelRaidDialog
          raid={view.cancelRaid}
          onClose={view.onCloseCancel}
          onCancelled={view.onCancelled}
        />
      )}
    </OrganizeSection>
  );
}

export default OrganizeNight;
