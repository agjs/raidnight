import { ApiError } from "@/lib/api/ApiError";

import { useToast } from "@/components/ui/Toast/index";

import { useAskToJoinMutation } from "@/features/raid/Raid.gear.mutations";
import {
  COPY,
  TURNED_AWAY
} from "@/features/raid/components/GearNotice/GearNotice.constants";
import type {
  IGearNoticeProps,
  IGearNoticeView
} from "@/features/raid/components/GearNotice/GearNotice.types";
import {
  gearDetail,
  gearHeadline
} from "@/features/raid/components/GearNotice/GearNotice.utils";

export function useGearNotice({
  raidId,
  bar,
  mine
}: IGearNoticeProps): IGearNoticeView {
  const ask = useAskToJoinMutation();
  const toast = useToast();

  return {
    headline: gearHeadline(bar, mine),
    detail: gearDetail(mine),
    canAsk: !mine.asked,
    isPending: ask.isPending,
    onAsk: () => {
      ask.mutate([raidId], {
        // the gear was read in the meantime and is enough: the yes simply counted
        onSuccess: () => {
          toast(COPY.signedUp);
        },
        onError: (error) => {
          toast(
            error instanceof ApiError && error.status === TURNED_AWAY
              ? COPY.askedToast
              : error.message
          );
        }
      });
    }
  };
}
