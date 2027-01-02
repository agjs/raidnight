import type { ClassName } from "@/lib/game/Game.types";
import type { RoleGroup } from "@/lib/game/specs";

import type {
  IRecruitingBody,
  IWanted
} from "@/features/communities/Communities.types";
import { neededText } from "@/features/communities/components/CommunityRaids/CommunityRaids.utils";
import type { WantedLevel } from "@/features/communities/components/Recruiting/Recruiting.types";

export function levelOf(
  recruiting: IWanted[],
  cls: ClassName,
  group: RoleGroup
): WantedLevel | null {
  return (
    recruiting.find((wanted) => wanted.cls === cls && wanted.group === group)
      ?.level ?? null
  );
}

/** The list with one class and role changed; no level takes it off. */
export function withLevel(
  recruiting: IWanted[],
  cls: ClassName,
  group: RoleGroup,
  level: WantedLevel | null
): IWanted[] {
  const others = recruiting.filter(
    (wanted) => wanted.cls !== cls || wanted.group !== group
  );

  return level === null ? others : [...others, { cls, group, level }];
}

/** Whether two lists say the same, whatever order they are in. */
export function isSameRecruiting(first: IWanted[], second: IWanted[]): boolean {
  return (
    first.length === second.length &&
    first.every(
      ({ cls, group, level }) => levelOf(second, cls, group) === level
    )
  );
}

/** "2 healers, 1 tank and 7 damage" */
export function shortTextOf(needed: IRecruitingBody["needed"]): string | null {
  const words = needed.map(({ group, short }) => neededText(group, short));
  const last = words.at(-1);

  if (last === undefined) {
    return null;
  }

  return words.length === 1
    ? last
    : `${words.slice(0, -1).join(", ")} and ${last}`;
}
