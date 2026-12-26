import { useState } from "react";

import { useCancelledRaids } from "@/features/lead/Lead.raids.queries";
import type { ICancelledRaid } from "@/features/lead/Lead.types";
import type { ICancelledRaidsView } from "@/features/lead/components/CancelledRaids/CancelledRaids.types";
import { startsLabelOf } from "@/features/lead/components/CancelledRaids/CancelledRaids.utils";

export function useCancelledRaidsView(): ICancelledRaidsView | null {
  const { data } = useCancelledRaids();
  const [restoring, setRestoring] = useState<ICancelledRaid | null>(null);

  if (!data || data.length === 0) {
    return null;
  }

  return {
    rows: data.map((raid) => ({
      id: raid.id,
      name: raid.name,
      startsLabel: startsLabelOf(raid.startsAt),
      onRestore: () => {
        setRestoring(raid);
      }
    })),
    restoring,
    onCloseRestore: () => {
      setRestoring(null);
    }
  };
}
