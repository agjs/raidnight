import type { IRemoval } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/RemovedList/RemovedList.constants";

/** Who removed the player and the reason they gave, on one line. */
export function removedLine({ by, reason }: IRemoval): string {
  return `${COPY.by}${by}${COPY.separator}${reason ?? COPY.noReason}`;
}
