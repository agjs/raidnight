import { useToast } from "@/components/ui/Toast/index";

import { useReviewCommunityMutation } from "@/features/communities/Communities.mutations";
import { useCommunitiesToReview } from "@/features/communities/Communities.queries";
import { COMMUNITY_REVIEW_COPY } from "@/features/communities/components/CommunityReview/CommunityReview.constants";
import type { ICommunityReviewView } from "@/features/communities/components/CommunityReview/CommunityReview.types";
import {
  discordLabel,
  reviewAnswerToast,
  startedLine
} from "@/features/communities/components/CommunityReview/CommunityReview.utils";

/** The owner's list of communities waiting for approval. Null while loading or when none wait. */
export function useCommunityReview(): ICommunityReviewView | null {
  const { data: waiting } = useCommunitiesToReview(true);
  const review = useReviewCommunityMutation();
  const toast = useToast();

  if (waiting === undefined || waiting.length === 0) {
    return null;
  }

  const answer = (id: string, name: string, approve: boolean) => {
    review.mutate([id, approve], {
      onSuccess: () => {
        toast(reviewAnswerToast(name, approve));
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  return {
    count: waiting.length,
    items: waiting.map((community) => ({
      id: community.id,
      name: community.name,
      crest: community.crest,
      startedLine: startedLine(community.startedBy, community.members),
      discordLabel: discordLabel(community.discordUrl),
      discordHref: community.discordUrl ?? "",
      aboutText: community.about ?? COMMUNITY_REVIEW_COPY.noDescription,
      disabled: review.isPending,
      onApprove: () => {
        answer(community.id, community.name, true);
      },
      onDecline: () => {
        answer(community.id, community.name, false);
      }
    }))
  };
}
