import type { HTMLAttributes } from "react";

import type { ClassName, RaidRole } from "@/lib/game/Game.types";

export interface IFrameProps {
  name: string;
  cls: ClassName;
  /** The role icon shown on the frame. */
  role: RaidRole;
  out?: boolean;
  you?: boolean;
  note?: string;
  /** Their yes is not sure yet: a paler bar with a dashed edge, marked "tentative". */
  tentative?: boolean;
  /** A leader pinned this place: a small brass mark. Shown only on leaders' edit screens. */
  pinned?: boolean;
  /** Makes the frame a button (the line-up edit menu opens from it). */
  onPick?: () => void;
  /** Drag-and-drop handlers for the frame's button, when the line-up can be rearranged by dragging. */
  dnd?: HTMLAttributes<HTMLButtonElement> & { draggable?: boolean };
  /** Another frame is being dragged over this one. */
  over?: boolean;
  /** This frame is the one being dragged. */
  lifted?: boolean;
}

export interface IOpenFrameProps {
  /** The role the place is for; without one (a seat of an in-game group) it shows the players mark. */
  role?: RaidRole | undefined;
  /** The word on the place: "Open". */
  label: string;
  /** Makes the place a button: a leader fills it. */
  onPick?: (() => void) | undefined;
  /** What the button does, for a screen reader: "Sign up a player as healer". */
  pickLabel?: string | undefined;
}
