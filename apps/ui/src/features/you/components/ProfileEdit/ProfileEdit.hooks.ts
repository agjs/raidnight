import { useSpecs } from "@/lib/catalog/Catalog.queries";
import type { ICharacter } from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";
import { useCharacter } from "@/lib/session/Session.queries";

import { blankCharacter } from "@/features/you/components/ProfileEdit/ProfileEdit.utils";

export interface IProfileEditStart {
  start: ICharacter;
  specs: ISpec[];
}

/**
 * The character the form starts from, and the specs to choose from. Null while either is still loading.
 */
export function useProfileEditStart(adding: boolean): IProfileEditStart | null {
  const { data: character } = useCharacter();
  const { data: specs } = useSpecs();

  if (!character || !specs) {
    return null;
  }

  return {
    start: adding ? blankCharacter(character) : character,
    specs
  };
}
