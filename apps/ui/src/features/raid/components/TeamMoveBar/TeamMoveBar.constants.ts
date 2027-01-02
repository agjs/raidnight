export const COPY = {
  label: "Move ",
  hint: "or press a player to swap",
  cancel: "Cancel"
} as const;

export const SPOTS = [
  { to: "A", label: "Team A" },
  { to: "B", label: "Team B" },
  { to: "aside", label: "Standby" }
] as const;

export const ROLES = [
  { group: "tank", label: "Tank" },
  { group: "healer", label: "Healer" },
  { group: "damage", label: "Damage" }
] as const;
