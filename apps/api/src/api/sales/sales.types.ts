import type * as schema from "../../clients/postgres/schema";
import { type SaleStatus } from "../../lib/sales/sales.types";

/*
 * Selling an item as a raid. A leader proposes a price, the raid's players vote, a majority puts the item up
 * for sale, and the first member to claim it is the buyer and gets a raid spot. Everything is visible to the
 * whole raid: the price, who proposed it, how each count stands, and who buys. Nothing here talks to Discord.
 */
export interface IActor {
  id: string;
  name: string;
}

export type ISaleRow = typeof schema.itemSales.$inferSelect;

export interface IProposal {
  itemId: number;
  price: number;
  note?: string | null;
}

export interface IDroppedItem {
  id: number;
  name: string;
}

export interface IBuyer {
  userId: string;
  characterId: string;
  name: string;
}

export interface IFreedReserve {
  characterId: string;
  userId: string;
}

export interface ISaleListRow {
  id: string;
  itemId: number;
  itemName: string;
  price: number;
  note: string | null;
  status: string;
  proposedBy: string;
  buyerCharacterId: string | null;
}

export interface ISaleView {
  id: string;
  itemId: number;
  itemName: string;
  price: number;
  note: string | null;
  status: SaleStatus;
  proposedBy: string;
  yes: number;
  no: number;
  voters: number;
  needed: number;
  myVote: boolean | null;
  canVote: boolean;
  buyer: { characterId: string; name: string } | null;
}
