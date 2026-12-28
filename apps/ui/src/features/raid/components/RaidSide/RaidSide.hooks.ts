import { useState } from "react";

import { usePriorities } from "@/lib/raid/Raid.planning.queries";

import type {
  IRaidSideProps,
  IRaidSideView,
  RaidSideDialog
} from "@/features/raid/components/RaidSide/RaidSide.types";
import { hasSomeoneSittingOut } from "@/features/raid/components/RaidSide/RaidSide.utils";

export function useRaidSide({
  tab,
  plan,
  requests,
  isLeader,
  ended
}: IRaidSideProps): IRaidSideView {
  const [dialog, setDialog] = useState<RaidSideDialog>(null);
  const { data: priorities } = usePriorities(plan.raid.id, isLeader);
  const openRequests = requests.filter((request) => request.status === "open");

  return {
    openRequests,
    // on an ended raid an unanswered request waits for nobody
    isOwnRequestsShown: !isLeader && !ended && openRequests.length > 0,
    isLineUpMenuShown: hasSomeoneSittingOut(plan),
    isLootTab: tab === "loot",
    dialog,
    priorities,
    onRequestBoss: () => {
      setDialog("request");
    },
    onAskWhy: () => {
      setDialog("why");
    },
    onCloseDialog: () => {
      setDialog(null);
    }
  };
}
