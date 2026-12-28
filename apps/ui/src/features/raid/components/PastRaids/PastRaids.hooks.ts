import { useState } from "react";

import { usePastRaids } from "@/features/raid/Raid.board.queries";
import { PAST_RAIDS_STEP } from "@/features/raid/Raid.constants";
import type { IPastRaidsView } from "@/features/raid/components/PastRaids/PastRaids.types";
import { toPastRow } from "@/features/raid/components/PastRaids/PastRaids.utils";

/** Null until the list has arrived, and when the community has no ended raid yet. */
export function usePastRaidsView(): IPastRaidsView | null {
  const [limit, setLimit] = useState(PAST_RAIDS_STEP);
  const { data: past } = usePastRaids(limit);

  if (!past || past.raids.length === 0) {
    return null;
  }

  return {
    rows: past.raids.map(toPastRow),
    hasMore: past.total > past.raids.length,
    onMore: () => {
      setLimit((current) => current + PAST_RAIDS_STEP);
    }
  };
}
