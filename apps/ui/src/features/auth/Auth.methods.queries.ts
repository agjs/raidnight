import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import type { IAuthMethods } from "@/features/auth/Auth.types";

/** Which sign-in methods the server offers; Discord is listed only when it is set up. */
export const fetchAuthMethods = (): Promise<IAuthMethods> =>
  unwrap(apiClient.GET("/api/auth/methods"));
