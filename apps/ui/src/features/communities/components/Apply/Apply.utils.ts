import type { IOwnCharacter } from "@/lib/character/Character.types";
import type { ISpec } from "@/lib/game/Game.types";
import { ROLE_GROUPS, type RoleGroup, roleGroup } from "@/lib/game/specs";
import { WEEKDAYS } from "@/lib/time/weekdays.constants";

import { COPY } from "@/features/communities/components/Apply/Apply.constants";

/** The roles a class can play, in the order the screens list them. */
export function groupsOfClass(cls: string, specs: ISpec[]): RoleGroup[] {
  return ROLE_GROUPS.filter((group) =>
    specs.some((spec) => spec.cls === cls && roleGroup(spec.role) === group)
  );
}

/** The role of the spec a character plays: what the form starts with. */
export function ownGroups(
  character: IOwnCharacter,
  specs: ISpec[]
): RoleGroup[] {
  const spec = specs.find(
    ({ id }) =>
      id === character.spec ||
      id === `${character.cls.toLowerCase()}/${character.spec}`
  );

  return spec === undefined ? [] : [roleGroup(spec.role)];
}

/** "Holy Priest" */
export function characterLine(
  character: IOwnCharacter,
  specs: ISpec[]
): string {
  const spec = specs.find(
    ({ id }) =>
      id === character.spec ||
      id === `${character.cls.toLowerCase()}/${character.spec}`
  );

  return spec === undefined ? character.cls : `${spec.name} ${character.cls}`;
}

export function toggled<T>(values: T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((other) => other !== value)
    : [...values, value];
}

/** The weekday a raid started on, at the reader's own time: 0 is Monday. */
function weekdayAt(startsAt: string): number {
  return (new Date(startsAt).getDay() + 6) % WEEKDAYS.length;
}

/**
 * How well the evenings fit the raids played last: "3 of their last 5 raids were on these evenings." Null while no
 * evening is chosen, or when there is no raid to compare with.
 */
export function eveningsNoteOf(
  weekdays: number[],
  recent: { startsAt: string }[]
): string | null {
  if (weekdays.length === 0 || recent.length === 0) {
    return null;
  }

  const fitting = recent.filter((raid) =>
    weekdays.includes(weekdayAt(raid.startsAt))
  ).length;

  return fitting === 0
    ? COPY.noEvenings
    : `${String(fitting)} of their last ${String(recent.length)} raids ${fitting === 1 ? "was" : "were"} on these evenings.`;
}
