import { shortDate } from "@/lib/time/dates";

import { COPY } from "@/features/raid/components/LineUpStatus/LineUpStatus.constants";
import type { ILineUpStatusProps } from "@/features/raid/components/LineUpStatus/LineUpStatus.types";

export function useLineUpStatus({ raid }: ILineUpStatusProps): string | null {
  if (raid.status !== "confirmed") {
    return null;
  }

  if (raid.settled) {
    return COPY.final;
  }

  if (!raid.settles) {
    return null;
  }

  return `This line-up is provisional: it changes with every answer until ${shortDate(raid.settles.date)}, ${raid.settles.time}, then everyone is told their place.`;
}
