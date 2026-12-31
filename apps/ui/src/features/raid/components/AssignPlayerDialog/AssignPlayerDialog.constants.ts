export const TITLE_ID = "assign-player-title";

export const COPY = {
  title: "Sign up a player",
  on: " on ",
  group: "Group ",
  anyRole: "Their own role",
  search: "Search by name",
  told: "They are told on Discord and can still say no.",
  tentative: "Tentative",
  tentativeHint: "They might come",
  finding: "Finding players",
  failed: "Could not load the players.",
  nobody: "Everyone who can play here is signed up.",
  noMatch: "No player by that name.",
  notListed: ", not a role they listed",
  signUpAs: "Sign up a player as ",
  signUpInGroup: "Sign up a player in group "
} as const;

/** The rows of the line-up as the drawer names them. */
export const GROUP_NAME = {
  tank: "Tank",
  healer: "Healer",
  damage: "Damage"
} as const;
