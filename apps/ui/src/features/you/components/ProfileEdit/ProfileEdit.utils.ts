import type { ICharacter } from "@/lib/character/Character.types";

/** Adding another character starts blank, keeping the usual times and the community. */
export function blankCharacter(character: ICharacter): ICharacter {
  return {
    ...character,
    firstName: "",
    surname: "",
    secondSpec: null
  };
}

/** Professions are picked up to the limit; picking past it changes nothing. */
export function toggleProfession(
  picked: string[],
  name: string,
  limit: number
): string[] {
  if (picked.includes(name)) {
    return picked.filter((n) => n !== name);
  }

  if (picked.length < limit) {
    return [...picked, name];
  }

  return picked;
}

/** The professions already on the profile that are still choices on this server. */
export function startingProfessions(
  profileProfessions: { name: string }[],
  choices: { name: string }[]
): string[] {
  return profileProfessions
    .filter((p) => choices.some((c) => c.name === p.name))
    .map((p) => p.name);
}
