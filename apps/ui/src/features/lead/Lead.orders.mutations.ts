import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/http/apiClient";

import { LEAD_KEYS } from "@/features/lead/Lead.constants";
import type {
  IOrderCart,
  TDecision
} from "@/features/lead/components/CraftCart/CraftCart.types";

export function useOrderMutations(scope: string) {
  const client = useQueryClient();
  const refresh = () =>
    client.invalidateQueries({ queryKey: LEAD_KEYS.craftOrders(scope) });
  const place = useMutation({
    mutationFn: async (body: IOrderCart) => {
      await apiClient.POST("/api/crafting/orders", { body });
    },
    onSuccess: refresh
  });
  const decide = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: TDecision }) => {
      await apiClient.PUT("/api/crafting/orders/{id}", {
        params: { path: { id } },
        body: { status }
      });
    },
    onSettled: refresh
  });

  return { place, decide };
}
