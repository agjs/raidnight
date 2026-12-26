/*
 * The player's own record and page, mapped with the same mappers the page uses.
 */
import { unwrap } from "@/lib/api/client";
import { toCharacter } from "@/lib/character/Character.utils";

import { toMyPage } from "@/features/you/You.page.utils";

import type { TSmokeClient } from "./clients";

export async function character(api: TSmokeClient) {
  const me = await unwrap(api.GET("/api/me/"));

  return toCharacter(me.character);
}

export async function myPage(api: TSmokeClient) {
  const [page, ranged, messages] = await Promise.all([
    unwrap(api.GET("/api/me/page")),
    unwrap(api.GET("/api/gear/ranged-average")),
    unwrap(api.GET("/api/me/messages"))
  ]);

  return toMyPage(page, ranged, messages, await character(api));
}
