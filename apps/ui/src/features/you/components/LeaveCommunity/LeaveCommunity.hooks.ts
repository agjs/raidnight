import { go } from "@/lib/community/community";

import { useToast } from "@/components/ui/Toast/index";

import { useLeaveCommunityMutation } from "@/features/you/You.profile.mutations";
import { COPY } from "@/features/you/components/LeaveCommunity/LeaveCommunity.constants";
import type {
  ILeaveCommunityProps,
  ILeaveCommunityView
} from "@/features/you/components/LeaveCommunity/LeaveCommunity.types";

/**
 * Leaving takes the player out of the community's upcoming raids; on success they are sent to the front page.
 */
export function useLeaveCommunity({
  community,
  onClose
}: ILeaveCommunityProps): ILeaveCommunityView {
  const leave = useLeaveCommunityMutation();
  const toast = useToast();

  return {
    title: `${COPY.leaveQuestionPrefix} ${community}${COPY.leaveQuestionSuffix}`,
    isPending: leave.isPending,
    onLeave: () => {
      leave.mutate([], {
        onSuccess: () => {
          go("/");
        },
        onError: (err) => {
          toast(err.message);
        }
      });
    },
    onClose
  };
}
