// Spot offers after the roster is planned, reminders before the raid, and replacement offers.
export interface IPlanView {
  role: string; // as the player will be known in the raid, e.g. "Healer"
  play: string[]; // boss names the player plays
  sit: string[]; // boss names the player sits out
  guides: { boss: string; url: string }[]; // guide links for the bosses played
}
