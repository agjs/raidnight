import { unwrap } from "@/lib/api/client";
import { apiClient } from "@/lib/http/apiClient";

/** The community a raid is in. Only a member of it is told; for anyone else, and for no raid at all, it is null. */
export async function fetchRaidHome(
  raidId: string | null
): Promise<string | null> {
  if (raidId === null) {
    return null;
  }

  try {
    const { slug } = await unwrap(
      apiClient.GET("/api/raids/{id}/where", {
        params: { path: { id: raidId } }
      })
    );

    return slug;
  } catch {
    return null;
  }
}
