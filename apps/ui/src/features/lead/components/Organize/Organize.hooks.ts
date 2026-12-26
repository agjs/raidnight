import { useSearchParams } from "react-router-dom";

import { permissionsOf } from "@/lib/community/permissions";
import { useRaidList } from "@/lib/raid/Raid.queries";
import { useSession } from "@/lib/session/Session.queries";

import { ORGANIZE_COPY } from "@/features/lead/components/Organize/Organize.constants";
import type { IOrganizeView } from "@/features/lead/components/Organize/Organize.types";
import {
  chooseRaid,
  dayLabelOf,
  orderRaids
} from "@/features/lead/components/Organize/Organize.utils";

export function useOrganize(): IOrganizeView | null {
  const { data: session } = useSession();
  const { data: raids } = useRaidList();
  const [params, setParams] = useSearchParams();

  if (!session || !raids) {
    return null;
  }

  const list = orderRaids(raids);
  const chosen = chooseRaid(list, params.get("raid")) ?? null;
  const tabs = list.map((raid) => ({
    raidId: raid.raidId,
    name: raid.name,
    dayLabel: dayLabelOf(raid),
    isOn: chosen !== null && chosen.raidId === raid.raidId,
    onSelect: () => {
      setParams({ raid: raid.raidId }, { replace: true });
    }
  }));

  return {
    canPlan: permissionsOf(session).plan,
    communityName: session.community?.name ?? ORGANIZE_COPY.fallbackCommunity,
    tabs,
    chosen
  };
}
