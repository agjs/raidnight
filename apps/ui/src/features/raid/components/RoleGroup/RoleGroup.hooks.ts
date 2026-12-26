import type { IRoleGroupProps } from "@/features/raid/components/RoleGroup/RoleGroup.types";

export function useRoleGroup({ need, members }: IRoleGroupProps) {
  const open = Math.max(0, need - members.length);

  return {
    size: Math.max(need, members.length),
    openKeys: Array.from(
      { length: open },
      (_, position) => `open-${String(position)}`
    )
  };
}
