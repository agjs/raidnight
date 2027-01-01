/** A soft reserve as a cancel keeps it, so a restore can bring it back. */
export interface IKeptReserve {
  characterId: string;
  itemId: number;
  at: string;
  // how many reserves the player had on the item; absent means one
  times?: number;
}

/** A hold as a cancel keeps it, so a restore can bring it back. */
export interface IKeptHold {
  itemId: number;
  characterId: string;
  reason: string | null;
  setByUserId: string;
  at: string;
}

/** What a cancelled raid had: stored in the cancel's decision record, put back by a restore. */
export interface IKept {
  reserves: IKeptReserve[];
  holds: IKeptHold[];
}

/** What is true when a raid is restored: who is still in the community, what still drops, who set holds, the limit. */
export interface IKeptFacts {
  characterIds: ReadonlySet<string>;
  itemIds: ReadonlySet<number>;
  userIds: ReadonlySet<string>;
  reserveLimit: number;
}
