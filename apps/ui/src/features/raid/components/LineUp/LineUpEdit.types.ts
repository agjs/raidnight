import type { RaidRole } from "@/lib/game/Game.types";
import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import type { LineUpChange, LineUpGroup } from "@/features/raid/Raid.types";

/** Who may change the line-up: leaders move anyone, helpers only move between in-game groups. */
export type EditRole = "leader" | "helper";

/** The player whose move menu is open. `withId` is set once a swap partner has been picked. */
export interface ILineUpEditMenu {
  id: string;
  withId?: string | undefined;
}

/** The in-game group a player can be dropped into, and whether it already has five members. */
export interface IPartyPlace {
  number: number;
  full: boolean;
}

/** An open place a leader fills with a member who has not signed up: a row of the line-up, or an in-game group. */
export interface IOpenPlace {
  group?: LineUpGroup | undefined;
  party?: number | undefined;
}

/** Where a dragged player was dropped. */
export type DropTarget =
  | { kind: "player"; id: string; party?: IPartyPlace | undefined }
  | { kind: "role"; group: LineUpGroup }
  | { kind: "out" }
  | { kind: "party"; number: number; full: boolean };

/** Everything the line-up edit state needs: the switch, menus, swaps, drags and drops. */
export interface ILineUpEdit {
  active: boolean;
  raidId: string;
  bossIndex: number;
  bossName: string;
  role: EditRole;
  menu: ILineUpEditMenu | null;
  setMenu: (menu: ILineUpEditMenu | null) => void;
  /** The player picked first for a swap, until a second player is picked. */
  swapFrom: string | null;
  setSwapFrom: (id: string | null) => void;
  /** Apply the change to this boss and every later boss. */
  later: boolean;
  setLater: (later: boolean) => void;
  /** A click on a player's frame: opens their menu, or completes a swap. */
  pick: (id: string) => void;
  /** The player being dragged, and what they are held over. */
  drag: string | null;
  setDrag: (id: string | null) => void;
  over: string | null;
  setOver: (key: string | null) => void;
  drop: (target: DropTarget) => void;
  /** Opens the drawer that takes this player out of the raid. Only set for a leader. */
  onRemove?: (player: IRosterPlayer) => void;
  /** Opens the drawer that signs a member up into an open place. Only set for a leader. */
  onAssign?: (place: IOpenPlace) => void;
}

/** A drop either changes the line-up, is refused because the group is full, or does nothing. */
export type ILineUpDrop =
  | { kind: "change"; action: LineUpChange }
  | { kind: "full"; number: number }
  | { kind: "none" };

export interface ILineUpDropContext {
  id: string;
  role: EditRole;
  /** The dragged player's place on this boss. */
  slot: RaidRole | "out" | undefined;
  /** The in-game group the dragged player is in now, if any. */
  partyNumber: number | undefined;
}
