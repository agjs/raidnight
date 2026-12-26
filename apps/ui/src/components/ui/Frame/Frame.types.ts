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
