// Roles as the planner sees them. Melee and ranged both count as "damage" when filling a line-up.
export const ROLES = ["tank", "healer", "melee", "ranged"] as const;

// The three groups a line-up is counted in.
export const GROUPS = ["tank", "healer", "damage"] as const;
