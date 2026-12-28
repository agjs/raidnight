export const COPY = {
  belowLead: " has gear score ",
  belowMid: " · this raid needs ",
  notOnRecord: " has no gear on record · this raid needs ",
  notRead: "'s gear is not read yet · this raid needs ",
  canLetIn: "You are not signed up. A leader can let you in anyway.",
  verifyFirst: "Verify with Battle.net to have it read, or ask a leader.",
  readSoon: "It is read from the game soon. A leader can let you in anyway.",
  asked: "You asked to join. A leader can let you in.",
  ask: "Ask to join",
  askedToast: "The leaders can see you asked.",
  signedUp: "You are signed up."
} as const;

// The server's answer to a yes the gear bar turns away: the try is kept for the leaders.
export const TURNED_AWAY = 409;
