import type { RaidRole } from "@/lib/game/Game.types";
import type { RoleGroup } from "@/lib/game/specs.groups.types";

/** Melee and ranged are both "damage" when a role switch is judged. */
export function roleGroup(role: RaidRole): RoleGroup {
  if (role === "melee" || role === "ranged") {
    return "damage";
  }

  return role;
}
