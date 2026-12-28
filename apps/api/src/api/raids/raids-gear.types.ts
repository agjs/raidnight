import { type GearVerdict, type IGearBar } from "../../lib/gear/gear-bar.types";

/** A character's stored gear, as the bar reads it. */
export interface ICharacterGear {
  score: number | null;
  itemLevel: number | null;
  verified: boolean;
}

/** How one character stands against one raid's gear bar. */
export interface IGearCheck {
  bar: IGearBar | null;
  gear: ICharacterGear;
  verdict: GearVerdict;
  // a leader let this player in despite the bar
  letIn: boolean;
  // the bar turned this player's sign-up away and no leader has let them in
  turnedAway: boolean;
  // the bar stands in the way of this player's yes
  blocked: boolean;
}

/** A player under a raid's gear bar, as the raid's leaders list them. */
export interface IBelowBarPlayer {
  characterId: string;
  name: string;
  cls: string;
  score: number | null;
  verified: boolean;
  // signed up before the bar stood where it stands now; false: the bar turned their sign-up away
  signedUp: boolean;
}
