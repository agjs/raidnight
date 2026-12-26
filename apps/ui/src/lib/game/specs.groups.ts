import type { RaidRole } from "@/lib/game/Game.types";

/** Melee and ranged are both "damage" when a role switch is judged. */
export function roleGroup(role: RaidRole): "tank" | "healer" | "damage" {
  if (role === "melee" || role === "ranged") {
    return "damage";
  }

  return role;
}
