import { useSpecs } from "@/lib/catalog/Catalog.queries";
import { usePlayers } from "@/lib/community/Community.queries";

import type { IPlayerListView } from "@/components/core/PlayerList/PlayerList.types";
import { buildPlayerRows } from "@/components/core/PlayerList/PlayerList.utils";

/**
 * Everyone who plays here, ordered for the list. Nothing is shown until the players have loaded.
 */
export function usePlayerList(): IPlayerListView {
  const { data: players } = usePlayers();
  const { data: specs } = useSpecs();

  if (players === undefined) {
    return { rows: [] };
  }

  return { rows: buildPlayerRows(players, specs) };
}
