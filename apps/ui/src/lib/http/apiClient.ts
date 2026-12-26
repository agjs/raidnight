import { createApiClient } from "@/lib/api/client";

/** The typed client for this page's origin. Feature code calls it. */
export const apiClient = createApiClient(
  typeof window !== "undefined" ? window.location.origin : ""
);
