import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { COMMUNITIES_KEYS } from "@/features/communities/Communities.constants";
import type {
  ICommunityCard,
  ICommunityPageBody,
  ICommunityToReview,
  IMyCommunityCard
} from "@/features/communities/Communities.types";

/** The listed communities, with what the player is to each. */
export const useCommunities = () =>
  useQuery({
    queryKey: COMMUNITIES_KEYS.communities(),
    queryFn: (): Promise<ICommunityCard[]> =>
      unwrap(apiClient.GET("/api/communities"))
  });

export const useCommunity = (slug: string) =>
  useQuery({
    queryKey: COMMUNITIES_KEYS.community(slug),
    queryFn: (): Promise<ICommunityPageBody> =>
      unwrap(
        apiClient.GET("/api/communities/{slug}", { params: { path: { slug } } })
      ),
    retry: false
  });

/** Admin: people asking to join. Only fetched when `enabled`. */
export const useCommunitiesToReview = (enabled: boolean) =>
  useQuery({
    queryKey: COMMUNITIES_KEYS.review(),
    queryFn: (): Promise<ICommunityToReview[]> =>
      unwrap(apiClient.GET("/api/platform/review")),
    enabled
  });

export const useMyCommunities = () =>
  useQuery({
    queryKey: COMMUNITIES_KEYS.myCommunities(),
    queryFn: (): Promise<IMyCommunityCard[]> =>
      unwrap(apiClient.GET("/api/communities/mine"))
  });
