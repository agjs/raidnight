import { QueryClient } from "@tanstack/react-query";

/*
 * What was just fetched is not fetched again because another part of the page mounts a moment later; every write
 * refetches everything anyway (useApiAction).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false, staleTime: 15_000 }
  }
});
