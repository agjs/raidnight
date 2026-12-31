import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import type { IAuthMethods, IDevUser } from "@/lib/auth/Auth.types";
import { toDevUsers } from "@/lib/auth/Auth.utils";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";

export const useDevUsers = () =>
  useQuery({
    queryKey: SHARED_KEYS.devUsers(),
    queryFn: async (): Promise<IDevUser[]> => {
      try {
        return toDevUsers(await unwrap(apiClient.GET("/api/dev/users")));
      } catch {
        return []; // production: the route is not there
      }
    }
  });

/**
 * Public: the sign-in methods, and whether signing in adds the player to the server's own Discord server. A failed
 * check leaves them unknown, which counts as no Discord and no server.
 */
export const useAuthMethods = () =>
  useQuery({
    queryKey: SHARED_KEYS.authMethods(),
    queryFn: (): Promise<IAuthMethods> =>
      unwrap(apiClient.GET("/api/auth/methods")),
    retry: false
  });
