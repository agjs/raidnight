import { CLASSES } from "../classes/classes.constants";
import { rolesOf } from "../classes/classes";
import { groupOf } from "../roles/roles";
import { GROUPS } from "../roles/roles.constants";
import { type Group } from "../roles/roles.types";
import { type ClassName, type IWanted } from "./recruiting.types";

/*
 * Which classes and roles a community looks for. Pure. Melee and ranged are one choice, "damage", as everywhere a
 * line-up is counted.
 */

/** The roles a class can play, in the order the screens list them. */
export function groupsOf(cls: string): Group[] {
  const playable = new Set(rolesOf(cls).map(groupOf));

  return GROUPS.filter((group) => playable.has(group));
}

/** Every class with the roles it can play. */
export function recruitingChoices(): { cls: ClassName; groups: Group[] }[] {
  return CLASSES.map((cls) => ({ cls, groups: groupsOf(cls) }));
}

/*
 * A list as it is saved: in the order of the classes and roles, whatever order it was sent in. Refused when it names
 * a role the class cannot play, or the same class and role twice.
 */
export function recruitingOf(
  sent: readonly IWanted[]
): { ok: true; wanted: IWanted[] } | { ok: false; error: string } {
  const wrong = sent.find(
    (wanted) => !groupsOf(wanted.cls).includes(wanted.group)
  );

  if (wrong !== undefined) {
    return { ok: false, error: `${wrong.cls} cannot play ${wrong.group}` };
  }

  const wanted = recruitingChoices().flatMap(({ cls, groups }) =>
    groups.flatMap((group) =>
      sent
        .filter((entry) => entry.cls === cls && entry.group === group)
        .map(({ level }) => ({ cls, group, level }))
    )
  );
  const kinds = new Set(wanted.map(({ cls, group }) => `${cls} ${group}`));

  return kinds.size === wanted.length
    ? { ok: true, wanted }
    : { ok: false, error: "the same class and role is listed twice" };
}
