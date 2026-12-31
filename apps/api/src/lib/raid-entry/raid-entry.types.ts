/** One faction's way to a raid's entry item: where it starts, and its quest ids. The last id finishes the chain. */
export interface IEntryChain {
  start: string;
  quests: number[];
}

/** The quest chain a player must finish to enter a raid. `name` is what it gives: "Drakefire Amulet". */
export interface IEntryQuests {
  name: string;
  alliance: IEntryChain;
  horde: IEntryChain;
}

export interface IEntryProgress {
  finished: boolean;
  questsDone: number;
  questsTotal: number;
}
