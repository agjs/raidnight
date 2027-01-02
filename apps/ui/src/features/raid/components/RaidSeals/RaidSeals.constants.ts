export const COPY = {
  live: "In progress",
  over: "Raid over",
  youPlayed: "You played",
  youWereLate: "You played, late",
  youMissed: "You did not come",
  youCancelled: "You cancelled in time",
  youBenched: "You were on the bench",
  timeConfirmed: "Time confirmed",
  waitingForTime: "Waiting for a leader to pick the time",
  placesFinal: "Places are final",
  placesNotFinal: "Places are not final yet",
  standby: "You are on standby",
  signedUp: "You are signed up",
  usualHours: "It fits your availability. Can you come?",
  otherHours: "Outside your availability. Can you come anyway?",
  cantMakeIt: "You said you can't make it",
  needs: "Needs: ",
  gearScore: " · gear score "
} as const;

/** The questions to a reader who has not answered: not asked of someone who plays in the other team. */
export const ASKING_SEALS = new Set(["ask", "out"]);

/** The lines about the reader, kept even when all is well. */
export const OWN_SEALS = new Set(["night", "mine", "played"]);
