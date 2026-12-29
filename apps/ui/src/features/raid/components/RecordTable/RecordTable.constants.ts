export const COPY = {
  player: "Player",
  taken: "Taken",
  deaths: "Deaths"
} as const;

/** The columns a table of players can be sorted by. */
export const COLUMNS = ["name", "amount", "rate", "taken", "deaths"] as const;
