import { useState } from "react";

import { QueryClient } from "@tanstack/react-query";

/** One query client for the life of a story. Nothing is retried, so a failing action fails once. */
export function useStoryClient(): QueryClient {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false }
        }
      })
  );

  return client;
}
