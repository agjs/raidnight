/** What is on record for one ended raid, as one member sees it. */
export interface IRaidRecord {
  /** How many were in the line-up. */
  lineUp: number;
  /** How many came, late or not. Null until attendance is marked. */
  played: number | null;
  /** The viewer's own outcome: an attendance result, "benched", "no record", or null when they were not in it. */
  mine: string | null;
}

export interface IPastRaid extends IRaidRecord {
  raidId: string;
  key: string;
  name: string;
  startsAt: string;
  /** The addon's report was pasted for it: its page has the fights, the numbers and the loot. */
  recorded: boolean;
}
