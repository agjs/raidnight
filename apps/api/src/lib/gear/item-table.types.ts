/** What the item table knows about one item. */
export interface IItemFacts {
  itemLevel: number;
  // poor, common, uncommon, rare, epic or legendary
  quality: string;
  twoHand: boolean;
}

/** The item table of data/seed/item-levels.json: every gear item we can name, by its id. */
export interface IItemTable {
  // the client build the table was built from
  build: string;
  items: ReadonlyMap<number, IItemFacts>;
}

/** A worn item as it is stored, before the item table is asked about it. */
export interface IStoredPiece {
  slot: string;
  itemId: number;
  // what Battle.net said of the worn item itself, where it said anything
  itemLevel: number | null;
  quality: string | null;
  inventoryType: string | null;
  twoHandByTooltip: boolean;
}
