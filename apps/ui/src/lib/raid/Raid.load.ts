import { unwrap } from "@/lib/api/client";
import { loadCatalog } from "@/lib/catalog/Catalog.load";
import { apiClient } from "@/lib/http/apiClient";
import { raidInfoOf } from "@/lib/raid/Raid.server.utils";

/** One raid from the server, with its catalog details. */
export async function loadRaid(id: string) {
  const catalog = await loadCatalog();
  const detail = await unwrap(
    apiClient.GET("/api/raids/{id}", { params: { path: { id } } })
  );
  const info = catalog.raids.get(detail.raid.key);

  if (!info) {
    throw new Error(`no catalog entry for ${detail.raid.key}`);
  }

  return {
    detail,
    info: raidInfoOf(
      { ...detail.raid, id: detail.raid.id, leader: detail.raid.leader },
      info
    )
  };
}
