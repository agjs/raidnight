import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { AUTH_KEYS } from "@/features/auth/Auth.constants";
import { fetchAuthMethods } from "@/features/auth/Auth.methods.queries";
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

/** Public: the sign-in methods. A failed check leaves them unknown, which counts as no Discord. */
export const useAuthMethods = () =>
  useQuery({
    queryKey: AUTH_KEYS.methods(),
    queryFn: fetchAuthMethods,
    retry: false
  });
