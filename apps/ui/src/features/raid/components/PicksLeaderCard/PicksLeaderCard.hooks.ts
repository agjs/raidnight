import { COPY } from "@/features/raid/components/PicksLeaderCard/PicksLeaderCard.constants";
import type {
  IPicksLeaderCardProps,
  IPicksLeaderCardView
} from "@/features/raid/components/PicksLeaderCard/PicksLeaderCard.types";

export function usePicksLeaderCard({
  pickedCount,
  playersTotal,
  locked,
  started
}: IPicksLeaderCardProps): IPicksLeaderCardView {
  const missing = Math.max(0, playersTotal - pickedCount);
  const share =
    playersTotal === 0 ? 0 : Math.round((pickedCount / playersTotal) * 100);

  return {
    meterWidth: `${String(share)}%`,
    missing,
    isRemindShown: missing > 0 && !locked,
    lockLabel: started ? COPY.lockAgain : COPY.lockNow,
    lockHint: started ? COPY.lockAgainHint : COPY.lockNowHint
  };
}
