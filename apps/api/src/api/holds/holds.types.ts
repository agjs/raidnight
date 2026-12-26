// Who sets or removes a hold: the leader's id and the name the notices show.
export interface IHoldActor {
  id: string;
  name: string;
}

export interface IHoldView {
  itemId: number;
  itemName: string;
  characterId: string;
  heldFor: string;
  reason: string | null;
  setBy: string;
  setAt: string;
}

// What a hold's notices and decision records say about one hold.
export interface IHoldFacts {
  itemName: string;
  heldFor: string;
  setBy: string;
  reason: string | null;
  raidName: string;
  raidId: string;
}

export interface ISetHoldInput {
  itemId: number;
  characterId: string;
  reason?: string | null;
}
