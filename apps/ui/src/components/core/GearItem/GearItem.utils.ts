import {
  GEAR_LINE_CLASS,
  GEAR_QUALITY_CLASS,
  POINTER_ABOVE,
  POINTER_OFFSET,
  ROW_GAP,
  ROW_INDENT,
  SLOT_NAME,
  TIP_WIDTH,
  WINDOW_EDGE
} from "@/components/core/GearItem/GearItem.constants";
import type {
  GearEntry,
  GearTipRow,
  IGearPoint,
  IGearRowBox
} from "@/components/core/GearItem/GearItem.types";
import { keyedItems } from "@/components/core/ItemTooltip/ItemTooltip.utils";

export function slotLabel(slot: string): string {
  const name = SLOT_NAME[slot];

  return name ?? slot;
}

/** The colour class of a quality. A missing quality reads as common; one the page does not know gets no colour. */
export function qualityClass(quality: string | null): string {
  return GEAR_QUALITY_CLASS[(quality ?? "common").toLowerCase()] ?? "";
}

export function gearTipRows(tip: GearEntry["tip"]): GearTipRow[] {
  return keyedItems(tip, (line) =>
    line.kind === "split"
      ? `split|${line.left}|${line.right}`
      : `${line.kind}|${line.text}`
  ).map(({ key, item: line }): GearTipRow => {
    if (line.kind === "split") {
      return { key, kind: "split", left: line.left, right: line.right };
    }

    return {
      key,
      kind: "line",
      className: GEAR_LINE_CLASS[line.kind],
      text: line.text
    };
  });
}

function anchorX(row: IGearRowBox, pointer: IGearPoint | null): number {
  return pointer === null ? row.left + ROW_INDENT : pointer.x + POINTER_OFFSET;
}

function anchorY(row: IGearRowBox, pointer: IGearPoint | null): number {
  return pointer === null ? row.bottom + ROW_GAP : pointer.y + POINTER_OFFSET;
}

/** Flipped to the left of the pointer (or the row) when the tooltip would run off the right of the window. */
function leftFlipped(row: IGearRowBox, pointer: IGearPoint | null): number {
  const edge = pointer === null ? row.right : pointer.x - POINTER_OFFSET;

  return Math.max(WINDOW_EDGE, edge - TIP_WIDTH);
}

/** Flipped above the pointer (or the row) when the tooltip would run off the bottom of the window. */
function topFlipped(
  row: IGearRowBox,
  pointer: IGearPoint | null,
  height: number
): number {
  const edge = pointer === null ? row.top - ROW_GAP : pointer.y - POINTER_ABOVE;

  return Math.max(WINDOW_EDGE, edge - height);
}

/** Where the tooltip goes for a row, given the pointer if there is one, and the window's size. */
export function placeTip(
  row: IGearRowBox,
  pointer: IGearPoint | null,
  height: number,
  viewport: { width: number; height: number }
): { left: number; top: number } {
  const x = anchorX(row, pointer);
  const y = anchorY(row, pointer);
  const left =
    x + TIP_WIDTH > viewport.width - WINDOW_EDGE
      ? leftFlipped(row, pointer)
      : x;
  const top =
    y + height > viewport.height - WINDOW_EDGE
      ? topFlipped(row, pointer, height)
      : y;

  return { left, top };
}
