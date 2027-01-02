import type {
  ICommunityRaidsProps,
  ICommunityRaidsView
} from "@/features/communities/components/CommunityRaids/CommunityRaids.types";
import {
  recentRowsOf,
  upcomingRowsOf
} from "@/features/communities/components/CommunityRaids/CommunityRaids.utils";

export function useCommunityRaids({
  upcoming,
  recent
}: ICommunityRaidsProps): ICommunityRaidsView {
  return { upcoming: upcomingRowsOf(upcoming), recent: recentRowsOf(recent) };
}
