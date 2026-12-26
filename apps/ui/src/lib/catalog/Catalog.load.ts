import { unwrap } from "@/lib/api/client";
import { toCatalog } from "@/lib/catalog/Catalog.utils";
import { apiClient } from "@/lib/http/apiClient";

let cache: Promise<ReturnType<typeof toCatalog>> | null = null;

const load = async () => toCatalog(await unwrap(apiClient.GET("/api/catalog")));

/** The catalog does not change while the app is open, so it is asked for once. */
export function loadCatalog() {
  return (cache ??= load());
}
