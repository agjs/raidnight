import { openPlaceLabel } from "@/features/raid/components/AssignPlayerDialog/AssignPlayerDialog.utils";
import type { IRoleGroupProps } from "@/features/raid/components/RoleGroup/RoleGroup.types";

export function useRoleGroup({ group, need, members, edit }: IRoleGroupProps) {
  const open = Math.max(0, need - members.length);
  // a leader drags a player onto the row; a helper only moves players between in-game groups
  const leaderEdit =
    edit?.active === true && edit.role === "leader" ? edit : null;

  const onAssign = leaderEdit?.onAssign;

  return {
    // a leader fills an open place with a member who has not signed up
    openPick:
      onAssign === undefined
        ? null
        : {
            label: openPlaceLabel({ group }),
            onPick: () => {
              onAssign({ group });
            }
          },
    // how many of the row's players are not sure yet: said in its heading, so the mark on their frames is explained
    tentative: members.filter(({ player }) => player.tentative === true).length,
    zoneEdit: leaderEdit,
    canDrag: leaderEdit !== null,
    // while a leader holds a player, every role says it takes them: a full role is not a closed one
    dropping: leaderEdit !== null && leaderEdit.drag !== null,
    size: Math.max(need, members.length),
    openKeys: Array.from(
      { length: open },
      (_, position) => `open-${String(position)}`
    )
  };
}
