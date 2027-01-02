import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

import { LEAD_KEYS } from "@/features/lead/Lead.constants";

export const useCraftOrders = (scope: string) =>
  useQuery({
    queryKey: LEAD_KEYS.craftOrders(scope),
    queryFn: () => unwrap(apiClient.GET("/api/crafting/orders")),
    refetchInterval: 30000
  });
