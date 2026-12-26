import type { IGameView } from "@/lib/character/Character.types";

export type GearEntry = IGameView["gear"][number];

export interface IGearItemProps {
  item: GearEntry;
}

export interface IGearPoint {
  x: number;
  y: number;
}

/** The box of the row the tooltip belongs to, in window coordinates. */
export interface IGearRowBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export type GearTipRow =
  | { key: string; kind: "split"; left: string; right: string }
  | { key: string; kind: "line"; className: string; text: string };
