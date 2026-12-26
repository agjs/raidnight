/*
 * Who a client is signed in as, the way the app reads it: the session, then the player's own record.
 */
import { unwrap } from "@/lib/api/client";

import type { TSmokeClient } from "./clients";

export async function session(api: TSmokeClient) {
  const { user } = await unwrap(api.GET("/api/session"));

  if (!user) {
    return { signedIn: false, setupDone: false, isLeader: false };
  }

  const me = await unwrap(api.GET("/api/me/"));

  return {
    signedIn: true,
    setupDone: me.character !== null,
    isLeader: user.role === "leader" || user.role === "admin"
  };
}
