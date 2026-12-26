import type { GetBody } from "@/lib/api/client.types";

/** A raid the community can run, from the catalog. */
export interface ICatalogRaid {
  key: string;
  name: string;
  size: number;
  bosses: number;
}

export type ICatalogBody = GetBody<"/api/catalog">;
