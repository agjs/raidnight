import type { RaidRole } from "@/lib/game/Game.types";

export const ROLE_NAME: Record<RaidRole, string> = {
  tank: "Tank",
  healer: "Healer",
  melee: "Melee",
  ranged: "Ranged"
};
