import { BRINGS } from "./groups.constants";
import { type IPlaying } from "./groups.types";

// The party-wide effect a player brings to a party of five, or null when their class brings none for their role.
export function partyBuff(player: IPlaying): string | null {
  const brings =
    player.cls === undefined ? undefined : BRINGS[player.cls]?.[player.role];

  return brings ?? null;
}

// tanks, melee, hunters (they gain from the melee effects), casters
export function laneOf(player: IPlaying): number {
  if (player.role === "tank") {
    return 0;
  }

  if (player.role === "melee") {
    return 1;
  }

  return player.cls === "Hunter" ? 2 : 3;
}

export function isCaster(player: IPlaying): boolean {
  return player.role === "ranged" && player.cls !== "Hunter";
}
