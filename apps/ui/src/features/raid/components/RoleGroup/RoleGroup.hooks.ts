import type { IRoleGroupProps } from "@/features/raid/components/RoleGroup/RoleGroup.types";

export function useRoleGroup({ need, members, edit }: IRoleGroupProps) {
  const open = Math.max(0, need - members.length);
  // a leader drags a player onto the row; a helper only moves players between in-game groups
  const leaderEdit =
    edit?.active === true && edit.role === "leader" ? edit : null;

  return {
    zoneEdit: leaderEdit,
    canDrag: leaderEdit !== null,
    size: Math.max(need, members.length),
    openKeys: Array.from(
      { length: open },
      (_, position) => `open-${String(position)}`
    )
  };
}
