export const COPY = {
  team: "Team ",
  of: " of ",
  ledBy: "led by ",
  separator: " · ",
  over: " too many: the planner shares the bosses out between them.",
  add: "Add a player"
} as const;

export const ROWS = [
  { group: "tank", label: "Tanks" },
  { group: "healer", label: "Healers" },
  { group: "damage", label: "Damage" }
] as const;
