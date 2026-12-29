import { usePlayers } from "@/lib/community/Community.queries";
import type { ClassName } from "@/lib/game/Game.types";
import { classColour } from "@/lib/game/classes";

import type { IPlayerLinkView } from "@/components/core/PlayerLink/PlayerLink.types";
import { findPlayer } from "@/components/core/PlayerLink/PlayerLink.utils";
import { playerPath } from "@/components/core/ProfilePage/ProfilePage.utils";

export function usePlayerLink(
  name: string,
  characterId: string | null | undefined,
  cls?: ClassName | null
): IPlayerLinkView {
  const { data: players } = usePlayers();
  const player = findPlayer(players ?? [], name, characterId);

  if (player === undefined) {
    return {
      linked: false,
      colour: cls === null || cls === undefined ? undefined : classColour(cls)
    };
  }

  return {
    linked: true,
    to: playerPath(player),
    colour: classColour(player.cls)
  };
}
