/** The parts of a raid as the community pages count them: melee and ranged are one. */
export const ROLE_GROUPS = ["tank", "healer", "damage"] as const;

export const GROUP_NAME: Record<(typeof ROLE_GROUPS)[number], string> = {
  tank: "Tank",
  healer: "Healer",
  damage: "Damage"
};
