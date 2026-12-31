// The four steps of a raid that is not done yet, each with its own hook; a raid that is done shows its attendance.
import { Attendance } from "@/components/core/Attendance/index";
import { RaidSwitchProvider } from "@/components/core/RaidSwitch/index";

import { useNight } from "@/features/lead/components/Organize/Night/Night.hooks";
import type {
  INightView,
  IPlayersView,
  IRaidOneProps,
  IReadyView,
  IWhenView
} from "@/features/lead/components/Organize/Organize.types";
import { usePlayers } from "@/features/lead/components/Organize/Players/Players.hooks";
import { useReady } from "@/features/lead/components/Organize/Ready/Ready.hooks";
import { useWhen } from "@/features/lead/components/Organize/When/When.hooks";
import { OrganizeNight } from "@/features/lead/components/OrganizeNight/index";
import { OrganizePlayers } from "@/features/lead/components/OrganizePlayers/index";
import { useOrganizeRaidOne } from "@/features/lead/components/OrganizeRaidOne/OrganizeRaidOne.hooks";
import type {
  IOrganizeRaidOneViewProps,
  IOrganizeRaidStepsProps
} from "@/features/lead/components/OrganizeRaidOne/OrganizeRaidOne.types";
import { OrganizeReady } from "@/features/lead/components/OrganizeReady/index";
import { OrganizeWhen } from "@/features/lead/components/OrganizeWhen/index";

/** The four steps. On the raid page (`inRaid`) the link to the line-up is left out: it is right beside them. */
export function OrganizeRaidSteps({
  plan,
  startMs,
  started,
  raidId,
  inRaid = false
}: IOrganizeRaidStepsProps) {
  const when: IWhenView = useWhen({ plan, startMs, started });
  const players: IPlayersView = usePlayers({ plan, started });
  const ready: IReadyView = useReady({ raidId });
  const night: INightView = useNight({ plan, startMs, started });

  return (
    <div className='@container'>
      <OrganizeWhen view={when} />
      <OrganizePlayers view={players} inRaid={inRaid} />
      <OrganizeReady view={ready} />
      <OrganizeNight view={night} />
    </div>
  );
}

export function OrganizeRaidOneView({ view }: IOrganizeRaidOneViewProps) {
  if (view === null) {
    return null;
  }

  if (view.isDone) {
    return (
      <div>
        <RaidSwitchProvider value={view.switchPick}>
          <Attendance raidId={view.raidId} />
        </RaidSwitchProvider>
      </div>
    );
  }

  return (
    <OrganizeRaidSteps
      plan={view.plan}
      startMs={view.startMs}
      started={view.started}
      raidId={view.raidId}
    />
  );
}

export function OrganizeRaidOne(props: IRaidOneProps) {
  const view = useOrganizeRaidOne(props);

  return <OrganizeRaidOneView view={view} />;
}

export default OrganizeRaidOne;
