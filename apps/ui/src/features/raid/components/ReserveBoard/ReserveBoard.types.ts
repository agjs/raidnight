import type { IItem, IRaidLoot } from "@/lib/loot/loot.types";

import type { IBoardPerson } from "@/features/raid/Raid.types";

export type BoardMode = "boss" | "player";

export interface IReserveBoardProps {
  raidId: string;
  /** The raid's loot, for the item tooltips. The names show without it. */
  loot: IRaidLoot | undefined;
}

/** An item on the board: the full item when the loot knows it, so its name opens the tooltip. */
export interface IBoardItemView {
  key: string;
  name: string;
  item: IItem | null;
  bossName: string;
  /** " ×2" when the player put two reserves on it, else empty. */
  timesText?: string;
}

/** A player on an item's line, with " ×2" when both their reserves are on it. */
export interface IBoardReserver extends IBoardPerson {
  timesText: string;
}

/** One reserved, held or sold item under its boss, with everyone who reserved it in the order they did. */
export interface IBoardItemRow extends IBoardItemView {
  reservedBy: IBoardReserver[];
  heldFor: IBoardPerson | null;
  /** Why a leader holds it, when they said. */
  holdReason: string | null;
  /** "For sale · 500g", or null when the raid does not sell it. */
  saleText: string | null;
}

export interface IBoardBossSection {
  key: string;
  heading: string;
  rows: IBoardItemRow[];
}

/** One player and what they reserved. */
export interface IBoardPlayerRow {
  key: string;
  characterId: string;
  name: string;
  standby: boolean;
  items: IBoardItemView[];
}

export interface IReserveBoardView {
  mode: BoardMode;
  isByBoss: boolean;
  isByPlayer: boolean;
  hasPlayerList: boolean;
  hasWithout: boolean;
  onByBoss: () => void;
  onByPlayer: () => void;
  /** "14 reserves by 9 of 12 players". */
  summary: string;
  emptyText: string | null;
  sections: IBoardBossSection[];
  players: IBoardPlayerRow[];
  /** Players of the raid who reserved nothing, with the label that says so and how many they are. */
  without: IBoardPlayerRow[];
  withoutLabel: string;
}
