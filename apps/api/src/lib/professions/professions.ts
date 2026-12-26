import { PROFESSIONS } from "./professions.constants";
import { type IProfession } from "./professions.types";

const PROFESSIONS_BY_NAME = new Map(
  PROFESSIONS.map((profession) => [profession.name.toLowerCase(), profession])
);

export function professionOf(name: string): IProfession | undefined {
  return PROFESSIONS_BY_NAME.get(name.trim().toLowerCase());
}

export function isMain(profession: IProfession): boolean {
  return profession.kind !== "secondary";
}

/*
 * UNVERIFIED: the address comes from a third-party write-up, not from Blizzard's site. Forever has no
 * realms; a character is "{name}-{surname}" in a region. Kept in one place so it is easy to correct.
 */
export function armoryUrl(
  region: string,
  firstName: string,
  surname: string
): string {
  const slug = characterSlug(firstName, surname);

  return `https://worldofwarcraft.blizzard.com/en-gb/forever/${encodeURIComponent(region.toLowerCase())}/armory/character/${encodeURIComponent(slug)}`;
}

function characterSlug(firstName: string, surname: string): string {
  return `${firstName}-${surname}`
    .toLowerCase()
    .replace(/[^\p{L}\p{N}-]+/gu, "");
}
