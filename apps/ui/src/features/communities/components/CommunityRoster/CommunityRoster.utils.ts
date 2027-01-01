import { classOf } from "@/lib/game/Game.utils";
import { classColour } from "@/lib/game/classes";
import { ROLE_GROUPS } from "@/lib/game/specs";

import type { ICommunityPageBody } from "@/features/communities/Communities.types";
import { GROUP_HEADING } from "@/features/communities/components/CommunityRoster/CommunityRoster.constants";
import type { IRosterGroup } from "@/features/communities/components/CommunityRoster/CommunityRoster.types";

/** The players counted by role and class, in the order of the roles. */
export function rosterGroupsOf(
  roster: ICommunityPageBody["roster"]
): IRosterGroup[] {
  return ROLE_GROUPS.map((group) => {
    const classes = roster
      .filter((row) => row.group === group)
      .map(({ cls, players }) => ({
        cls: classOf(cls),
        colour: classColour(classOf(cls)),
        players
      }));

    return {
      group,
      heading: GROUP_HEADING[group],
      total: classes.reduce((sum, { players }) => sum + players, 0),
      classes
    };
  });
}
