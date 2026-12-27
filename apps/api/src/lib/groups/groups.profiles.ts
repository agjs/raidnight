import { MANA_CLASSES, SPIRIT_HEALER_CLASSES } from "./groups.constants";
import { type IPlaying, type Profile } from "./groups.types";

export type Zone = "front" | "back";

// Where a player stands: at the boss with the tanks, or at range.
export function zoneOf(player: IPlaying): Zone {
  return player.role === "tank" || player.role === "melee" ? "front" : "back";
}

function usesMana(player: IPlaying): boolean {
  if (player.role === "healer") {
    return true;
  }

  if (player.cls === undefined) {
    return player.role === "ranged";
  }

  return (
    MANA_CLASSES.includes(player.cls) ||
    (player.cls === "Druid" && player.role === "ranged")
  );
}

function roleProfile(player: IPlaying): Profile {
  if (player.role === "ranged") {
    return player.cls === "Hunter" ? "ranged-physical" : "caster-damage";
  }

  return player.role;
}

// The groups of players this one belongs to when an effect asks who gains from it.
export function profilesOf(player: IPlaying): Profile[] {
  const isSpiritHealer =
    player.role === "healer" &&
    player.cls !== undefined &&
    SPIRIT_HEALER_CLASSES.includes(player.cls);

  const isShamanHealer = player.role === "healer" && player.cls === "Shaman";

  return [
    "everyone",
    roleProfile(player),
    ...(usesMana(player) ? (["mana-user"] as const) : []),
    ...(isSpiritHealer ? (["spirit-healer"] as const) : []),
    ...(isShamanHealer ? (["shaman-healer"] as const) : []),
  ];
}

// What an effect with these weights is worth to a player with these profiles: the highest that applies.
export function gainOf(
  weights: Partial<Record<Profile, number>> | undefined,
  profiles: readonly Profile[]
): number {
  return profiles.reduce(
    (best, profile) => Math.max(best, weights?.[profile] ?? 0),
    0
  );
}
