import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import type { IDevUser } from "@/lib/auth/Auth.types";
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
