import { cn } from "@/lib/classnames/cn";

import { CHANGE_MARK } from "@/features/raid/components/BossChanges/BossChanges.constants";
import type { IBossChangesProps } from "@/features/raid/components/BossChanges/BossChanges.types";

export function useBossChanges({ changes }: IBossChangesProps) {
  return changes.map((change) => ({
    key: `${change.playerId}-${change.kind}`,
    name: change.name,
    text: change.text,
    sign: CHANGE_MARK[change.kind].sign,
    markClassName: cn(
      "flex size-5 flex-none items-center justify-center rounded-full border border-current text-[11px] font-extrabold",
      CHANGE_MARK[change.kind].tone
    )
  }));
}
