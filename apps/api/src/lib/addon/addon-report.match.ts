import { fold } from "./addon-format";
import {
  type IBossRef,
  type IReportPerson,
  type IRosterChar,
} from "./addon.types";
import { groupBy } from "../collections/group-by";

const onlyLetters = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]/g, "");

// A first name identifies someone only when no one else on the roster shares it.
function uniqueFirstNames<T extends IRosterChar>(roster: T[]): [string, T][] {
  return [...groupBy(roster, (character) => fold(character.firstName))].flatMap(
    ([firstName, sharing]) => {
      const only = sharing.length === 1 ? sharing.at(0) : undefined;

      return only === undefined ? [] : [[firstName, only] as const];
    }
  );
}

// Finds the roster character a report name belongs to: by the id from the plan, else by full name, else by a first name nobody shares.
export function rosterMatcher<T extends IRosterChar>(
  roster: T[]
): (person: IReportPerson) => T | null {
  const byId = new Map(roster.map((character) => [character.id, character]));
  const byFullName = new Map(
    roster.map((character) => [
      fold(`${character.firstName} ${character.surname}`),
      character,
    ])
  );
  const byFirstName = new Map(uniqueFirstNames(roster));

  return (person) => {
    // the id came from the plan the leader loaded; it counts only when it is on this raid's roster
    const fromId = person.id === null ? undefined : byId.get(person.id);

    if (fromId !== undefined) {
      return fromId;
    }

    const name = fold(person.n);
    const fromFullName = byFullName.get(name);

    if (fromFullName !== undefined) {
      return fromFullName;
    }

    return name.includes(" ") ? null : (byFirstName.get(name) ?? null);
  };
}

// Finds the boss a pull names: by its name or an alias, else by the position the addon sent.
export function bossMatcher(
  bosses: IBossRef[]
): (name: string, position: number | null) => IBossRef | null {
  const byName = new Map(
    bosses.flatMap((boss) =>
      [boss.name, ...boss.aliases].map(
        (name) => [onlyLetters(name), boss] as const
      )
    )
  );
  const byPosition = new Map(bosses.map((boss) => [boss.position, boss]));

  return (name, position) =>
    byName.get(onlyLetters(name)) ??
    (position === null ? null : (byPosition.get(position) ?? null));
}
