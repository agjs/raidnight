import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import type { IPlayerProfile } from "@/lib/character/Character.types";
import type { IInviteLink, IMember } from "@/lib/community/Community.types";
import { toMembers, toPlayerProfile } from "@/lib/community/Community.utils";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";

/** Leaders only: each player's record in the community. Off for everyone else, who may not read it. */
export const useMembers = (enabled = true) =>
  useQuery({
    queryKey: SHARED_KEYS.members(),
    queryFn: async (): Promise<IMember[]> =>
      toMembers(await unwrap(apiClient.GET("/api/lead/players"))),
    enabled
  });

/** Admin: the invite link. Only fetched when `enabled`. */
export const useInviteLink = (enabled: boolean) =>
  useQuery({
    queryKey: SHARED_KEYS.invite(),
    queryFn: (): Promise<IInviteLink> =>
      unwrap(apiClient.GET("/api/admin/invite")),
    enabled
  });

/** Members: everyone with a character, with the name they go by, professions and Armory link. */
export const usePlayers = () =>
  useQuery({
    queryKey: SHARED_KEYS.players(),
    queryFn: async (): Promise<IPlayerProfile[]> =>
      (await unwrap(apiClient.GET("/api/players"))).map(toPlayerProfile)
  });
