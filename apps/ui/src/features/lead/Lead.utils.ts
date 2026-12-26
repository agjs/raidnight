import type { ICatalogBody } from "@/lib/catalog/Catalog.types";
import { raidInfoOf } from "@/lib/raid/Raid.server.utils";
import type { IRaidDetailBody, IRaidInfo } from "@/lib/raid/Raid.types";

/** A scheduled raid with what the catalog knows about it. Throws when the catalog does not have it. */
export function raidInfoFromCatalog(
  raid: IRaidDetailBody["raid"],
  catalog: ICatalogBody["raids"]
): IRaidInfo {
  const entry = catalog.find((r) => r.key === raid.key);

  if (!entry) {
    throw new Error(`no catalog entry for ${raid.key}`);
  }

  return raidInfoOf(raid, entry);
}
