import type { IPlayerProfile } from "@/lib/character/Character.types";

/** A value that was given and is not empty. */
export function hasText(value: string | null | undefined): value is string {
  return value !== undefined && value !== null && value !== "";
}

/**
 * The player the caller means: by character id when there is one, otherwise by name.
 */
export function findPlayer(
  players: IPlayerProfile[],
  name: string,
  characterId: string | null | undefined
): IPlayerProfile | undefined {
  if (hasText(characterId)) {
    return players.find((player) => player.characterId === characterId);
  }

  return players.find((player) => player.name === name);
}
