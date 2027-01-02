import { type RaidRow } from "./raids-detail.types";

export type TeamLetter = "A" | "B";

/** The two teams of a raid that was split: each is a raid of its own, and Team B names Team A. */
export interface ITeamPair {
  A: RaidRow;
  B: RaidRow;
}

/** What tells which team a raid is. */
export type SplitRaid = Pick<RaidRow, "id" | "splitFromId">;
