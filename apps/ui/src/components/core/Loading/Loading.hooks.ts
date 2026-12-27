import { useContext, useSyncExternalStore } from "react";

import { QueryClientContext } from "@tanstack/react-query";

import { loadingWatchOf } from "@/components/core/Loading/Loading.utils";

function never(): boolean {
  return false;
}

function subscribeToNothing(): () => void {
  return () => undefined;
}

/**
 * True while the app has been waiting for data it has never had, long enough to say so. Read from TanStack Query,
 * the one place that knows, so no page passes a loading flag. Outside a query client (a test, a story) it is false.
 */
export function useLoadingShown(): boolean {
  const client = useContext(QueryClientContext);
  const watch = client === undefined ? null : loadingWatchOf(client);

  return useSyncExternalStore(
    watch?.subscribe ?? subscribeToNothing,
    watch?.isShown ?? never,
    never
  );
}
