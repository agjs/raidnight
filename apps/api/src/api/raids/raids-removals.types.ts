/** A leader's removal of one player from one raid, as the raid page and the bot show it. */
export interface IRemoval {
  characterId: string;
  userId: string;
  // the leader's display name; "a leader" when they have since left
  by: string;
  reason: string | null;
  at: string;
}

/** A removed player as the raid's leaders list them. */
export interface IRemovedPlayer extends IRemoval {
  name: string;
  cls: string;
}
