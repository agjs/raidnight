import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import { loadCatalog } from "@/lib/catalog/Catalog.load";
import type { ICatalogRaid } from "@/lib/catalog/Catalog.types";
import { toCatalogRaids } from "@/lib/catalog/Catalog.utils";
import type { ISpec } from "@/lib/game/Game.types";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";

export const useSpecs = () =>
  useQuery({
    queryKey: SHARED_KEYS.specs(),
    queryFn: async (): Promise<ISpec[]> => (await loadCatalog()).specs,
    staleTime: Infinity
  });

export const useCatalogRaids = () =>
  useQuery({
    queryKey: SHARED_KEYS.catalogRaids(),
    queryFn: async (): Promise<ICatalogRaid[]> =>
      toCatalogRaids((await unwrap(apiClient.GET("/api/catalog"))).raids),
    staleTime: Infinity
  });
