/** One step of the gear bar: its name, the gear score it asks for, and what that means in a line. */
export interface IGearBar {
  name: string;
  score: number;
  about: string;
}

/** What is known of a character's gear when it is held against a bar. */
export interface IGearStanding {
  // the stored gear score; null when no worn gear was ever read
  score: number | null;
  // Battle.net confirmed the character is its owner's: only then does its gear count as measured
  verified: boolean;
}

/*
 * How a character stands against a raid's bar: "none" when the raid has no bar, "unmeasured" when there is no
 * score to hold against it (not verified, or gear never read).
 */
export type GearVerdict = "none" | "ok" | "below" | "unmeasured";
