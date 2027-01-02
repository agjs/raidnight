export const COPY = {
  updateGear: "Update gear",
  gearRead: "Gear read ",
  daily: ". It is also read every day by itself.",
  synced: "Gear updated from Battle.net.",
  kept: "Battle.net didn’t answer. Your gear is unchanged.",
  off: "This server can’t read gear from Battle.net.",
  // Blizzard answers "not found" for an account that does not share its game data, while its armory shows it
  missing:
    "Blizzard isn’t sharing this character. On Battle.net, open Privacy and share game data with community developers."
} as const;
