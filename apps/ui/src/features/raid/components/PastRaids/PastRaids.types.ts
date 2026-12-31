/** One ended raid in the list: its name, when it was and how many played, and the reader's own outcome. */
export interface IPastRaidRow {
  key: string;
  to: string;
  name: string;
  /** "Sun 27 Dec · 10 of 10 played", and "· Recorded" when the addon's report is in. */
  meta: string;
  /** "You played", or null when the reader was not in it. */
  mine: string | null;
}

export interface IPastRaidsView {
  rows: IPastRaidRow[];
  /** There are older raids than the ones listed. */
  hasMore: boolean;
  onMore: () => void;
}
