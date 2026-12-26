import type { ICharacter } from "@/lib/character/Character.types";

/** "?new=1" is the only value that means adding another character. */
export function isAddingCharacter(value: string | null): boolean {
  return value === "1";
}

/** A blank character for adding another one: the usual times and the community stay, the identity goes. */
export function blankCharacter(character: ICharacter): ICharacter {
  return {
    ...character,
    firstName: "",
    surname: "",
    secondSpec: null
  };
}
