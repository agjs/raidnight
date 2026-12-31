import { BLANK_CHARACTER } from "@/lib/character/Character.defaults";
import type { ICharacter } from "@/lib/character/Character.types";
import { isText } from "@/lib/format/Text.utils";
import { classOf, factionOf, regionOf, specIdOf } from "@/lib/game/Game.utils";
import { roleOfSpec } from "@/lib/game/specs";
import type { MeBody } from "@/lib/session/Session.types";

/** The body a character is saved with; with `asNew` the server adds another character. */
export function toCharacterBody(character: ICharacter, asNew: boolean) {
  const [, spec] = character.spec.split("/");
  const secondSpec = isText(character.secondSpec)
    ? (character.secondSpec.split("/")[1] ?? null)
    : null;

  return {
    ...(asNew ? { id: "new" as const } : {}),
    firstName: character.firstName,
    surname: character.surname,
    region: character.region,
    faction: character.faction,
    class: character.cls,
    mainRole: roleOfSpec(character.spec),
    secondSpec,
    switchOk: Boolean(secondSpec),
    spec: spec ?? ""
  };
}

/** The character the player plays here, or the blank one when there is none yet. */
export function toCharacter(character: MeBody["character"]): ICharacter {
  if (!character) {
    return BLANK_CHARACTER;
  }

  return {
    id: character.id,
    firstName: character.firstName,
    surname: character.surname,
    region: regionOf(character.region),
    faction: factionOf(character.faction),
    cls: classOf(character.cls),
    spec: specIdOf(character.cls, character.spec),
    secondSpec: isText(character.secondSpec)
      ? specIdOf(character.cls, character.secondSpec)
      : null,
    verified: character.verified
  };
}
