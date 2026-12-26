import { usePlayers } from "@/lib/community/Community.queries";
import { classColour } from "@/lib/game/classes";

import type { IPlayerLinkView } from "@/components/core/PlayerLink/PlayerLink.types";
import { findPlayer } from "@/components/core/PlayerLink/PlayerLink.utils";
import { playerPath } from "@/components/core/ProfilePage/ProfilePage.utils";

export function usePlayerLink(
  name: string,
  characterId: string | null | undefined
): IPlayerLinkView {
  const { data: players } = usePlayers();
  const player = findPlayer(players ?? [], name, characterId);

  if (player === undefined) {
    return { linked: false };
  }

  return {
    linked: true,
    to: playerPath(player),
    colour: classColour(player.cls)
  };
}
