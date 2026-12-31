import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { AUTH_KEYS } from "@/features/auth/Auth.constants";
import { fetchRaidHome } from "@/features/auth/Auth.raid.queries";
import type { IInviteCheck } from "@/features/auth/Auth.types";

/** Public: whether an invite code still works. */
export const useJoin = (code: string) =>
  useQuery({
    queryKey: AUTH_KEYS.join(code),
    queryFn: (): Promise<IInviteCheck> =>
      unwrap(apiClient.GET("/api/join/{code}", { params: { path: { code } } })),
    retry: false
  });

/** Signed in, with a raid attached to the invite: the raid's community when the player is already in it. */
export const useRaidHome = (raidId: string | null, enabled: boolean) =>
  useQuery({
    queryKey: AUTH_KEYS.raidHome(raidId),
    queryFn: () => fetchRaidHome(raidId),
    enabled: enabled && raidId !== null,
    retry: false
  });

/**
 * Signed in, on the link of a raid whose community the person is not in: what the link invites them to. The link
 * of an open raid is the invitation; any other link shows nothing.
 */
export const useRaidInvitation = (raidId: string, slug: string | null) =>
  useQuery({
    queryKey: AUTH_KEYS.raidInvitation(raidId, slug),
    queryFn: (): Promise<IInviteCheck> =>
      unwrap(
        apiClient.GET("/api/raids/{id}/invitation", {
          params: { path: { id: raidId }, query: { slug: slug ?? undefined } }
        })
      ),
    retry: false
  });
