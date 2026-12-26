import type { IPlayerProfile } from "@/lib/character/Character.types";

import {
  recipesWord,
  skillText,
  suppliesFor
} from "@/components/core/ProfilePage/ProfilePage.utils";
import type { IProfessionRow } from "@/components/core/ProfileProfessions/ProfileProfessions.types";

/** The profession rows, each with the supplies the player brings from that profession. */
export function useProfessionRows(
  professions: IPlayerProfile["professions"],
  game: IPlayerProfile["game"]
): IProfessionRow[] {
  return professions.map((profession) => ({
    name: profession.name,
    skill:
      profession.skill === null
        ? null
        : skillText(profession.skill, profession.maxSkill),
    makes: profession.makes,
    brings: suppliesFor(game ?? null, profession.name).map((supply) => ({
      key: supply.key,
      label: supply.label,
      title: supply.recipes.join("\n"),
      count: supply.recipes.length,
      word: recipesWord(supply.recipes.length)
    }))
  }));
}
