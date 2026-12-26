import { apiClient } from "@/lib/http/apiClient";
import type { MeBody } from "@/lib/session/Session.types";
import { nowMs } from "@/lib/time/now";

/*
 * The session, the top bar and the page each need the player's own record as a page opens. They share one
 * request made within a moment of each other; a write forgets it (forgetShared), so nothing stale survives one.
 */
const shared: { me: Promise<{ data?: MeBody }> | null; at: number } = {
  me: null,
  at: 0
};

export function fetchMyRecord() {
  if (!shared.me || nowMs() - shared.at > 2000) {
    shared.at = nowMs();
    shared.me = apiClient.GET("/api/me/");
  }

  return shared.me;
}

/** Called after every write: the next read of the player's own record asks the server again. */
export function forgetShared() {
  shared.me = null;
}
