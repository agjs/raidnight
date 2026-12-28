import { type SaleStatus } from "../../lib/sales/sales.types";

/** A player as the reserve board names them: the name in their class colour, linked by their character. */
export interface IBoardPerson {
  characterId: string;
  name: string;
  cls: string;
}

export interface IBoardPlayer extends IBoardPerson {
  /** Signed up but on the bench: not in the line-up. */
  standby: boolean;
  /** What they reserved, in the order they picked. Empty when they picked nothing. */
  itemIds: number[];
}

export interface IBoardItem {
  id: number;
  name: string;
  quality: string;
  bossPosition: number;
  bossName: string;
  /** Who reserved it, first pick first. */
  reservedBy: IBoardPerson[];
  heldFor: IBoardPerson | null;
  sale: { status: SaleStatus; price: number; buyer: string | null } | null;
}

/** Everyone's soft reserves on one raid. */
export interface IReserveBoard {
  limit: number;
  locked: boolean;
  players: IBoardPlayer[];
  items: IBoardItem[];
}
