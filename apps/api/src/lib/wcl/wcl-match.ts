import { requireFirst } from "../collections/require";
import { type IActor, type IBossRef, type IRosterChar } from "./wcl-map.types";

// "Name", "Name Surname" and "Name-Surname" all count as the character. Case and spacing do not matter.
export function nameKeys(character: IRosterChar): string[] {
  const first = character.firstName.trim().toLowerCase();
  const surname = character.surname.trim().toLowerCase();

  return [first, `${first} ${surname}`, `${first}-${surname}`];
}

function normalName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

// The roster character a log name belongs to, or null when no name or more than one name fits.
export function matchCharacter(
  name: string,
  roster: IRosterChar[]
): string | null {
  const key = normalName(name);
  const hits = roster.filter((character) => nameKeys(character).includes(key));

  return hits.length === 1
    ? requireFirst(hits, "the matching player").id
    : null;
}

// The boss a fight belongs to: by name or alias, ignoring case. Unknown encounters return null.
export function matchBoss(
  encounterName: string,
  bosses: IBossRef[]
): number | null {
  const key = normalName(encounterName);
  const hits = bosses.filter((boss) =>
    [boss.name, ...boss.aliases].some((alias) => normalName(alias) === key)
  );

  return hits.length === 1 ? requireFirst(hits, "the matching boss").id : null;
}

// Roster characters who appear among the log's players: they attended.
export function attendedFromActors(
  actors: IActor[],
  roster: IRosterChar[]
): Set<string> {
  const attended = actors.map((actor) => matchCharacter(actor.name, roster));

  return new Set(attended.filter((id): id is string => id !== null));
}
