// Step 2: who is coming. Sign-ups, the invite, the line-up, and the first-come picker when the raid is over-full.
import { CopyInvite } from "@/components/core/CopyInvite/index";
import { GearBarDialog } from "@/components/core/GearBarDialog/index";
import { UnreachableLine } from "@/components/core/UnreachableLine/index";
import { LinkButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { SECTION_TITLES } from "@/features/lead/components/Organize/Organize.constants";
import { OrganizeActions } from "@/features/lead/components/OrganizeActions/index";
import { useOrganizePlayers } from "@/features/lead/components/OrganizePlayers/OrganizePlayers.hooks";
import type { IOrganizePlayersProps } from "@/features/lead/components/OrganizePlayers/OrganizePlayers.types";
import { OrganizeSection } from "@/features/lead/components/OrganizeSection/index";
import { PlaysFirst } from "@/features/lead/components/PlaysFirst/index";

export function OrganizePlayers(props: IOrganizePlayersProps) {
  const view = useOrganizePlayers(props);

  return (
    <OrganizeSection
      n={2}
      title={SECTION_TITLES.signups}
      state={view.state}
      how={view.how}
      notice={<UnreachableLine reach={view.reach} />}
    >
      <OrganizeActions actions={view.actions} />
      {view.showInvite && <CopyInvite />}
      {props.inRaid !== true && (
        <LinkButton variant='steel' size='small' to={view.lineUpPath}>
          <Icon name='users' />
          {view.lineUpLabel}
        </LinkButton>
      )}
      {view.gear !== null && (
        <GearBarDialog
          raid={view.gear.raid}
          current={view.gear.current}
          onClose={view.onCloseGear}
        />
      )}
      {view.isFirstOpen && (
        <PlaysFirst raidId={view.raidId} onClose={view.onCloseFirst} />
      )}
    </OrganizeSection>
  );
}

export default OrganizePlayers;
