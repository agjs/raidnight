import { tooltipLines } from "@/lib/loot/loot";
import type { IItem } from "@/lib/loot/loot.types";

import {
  DEFAULT_ITEM_COLOUR,
  QUALITY_COLOUR,
  TIP_EDGE,
  TIP_WIDTH_WITH_EDGE,
  TOOLTIP_LINE_CLASS
} from "@/components/core/ItemTooltip/ItemTooltip.constants";
import type { TooltipRow } from "@/components/core/ItemTooltip/ItemTooltip.types";

export function isKnownQuality(quality: string): quality is IItem["quality"] {
  return Object.hasOwn(QUALITY_COLOUR, quality);
}

/** The colour of an item's name. An unknown quality gets the default colour. */
export function itemColour(quality: string): string {
  if (isKnownQuality(quality)) {
    return QUALITY_COLOUR[quality];
  }

  return DEFAULT_ITEM_COLOUR;
}

/** Keys that stay the same when lines are added below, unlike positions in the list. */
export function keyedItems<T>(
  items: readonly T[],
  labelOf: (item: T) => string
): { key: string; item: T }[] {
  const seen = new Map<string, number>();

  return items.map((item) => {
    const label = labelOf(item);
    const count = seen.get(label) ?? 0;

    seen.set(label, count + 1);

    return { key: `${label}#${String(count)}`, item };
  });
}

/** The tooltip lines as rows the view can draw without deciding anything. */
export function tooltipRows(item: IItem, bossName: string): TooltipRow[] {
  return keyedItems(tooltipLines(item, bossName), (line) =>
    line.kind === "split"
      ? `split|${line.left}|${line.right}`
      : `${line.kind}|${line.text}`
  ).map(({ key, item: line }): TooltipRow => {
    if (line.kind === "split") {
      return { key, kind: "split", left: line.left, right: line.right };
    }

    return {
      key,
      kind: "line",
      className: TOOLTIP_LINE_CLASS[line.kind],
      text: line.text
    };
  });
}

/** The left edge of a tooltip: under its anchor, kept at least 8 pixels from either edge of the window. */
export function tipLeft(
  anchorLeft: number | undefined,
  viewportWidth: number
): number {
  return Math.max(
    TIP_EDGE,
    Math.min(anchorLeft ?? TIP_EDGE, viewportWidth - TIP_WIDTH_WITH_EDGE)
  );
}

/** A tooltip opens above its name when the name is in the lower half of the window: under it there is less room. */
export function tipGoesAbove(
  anchorTop: number | undefined,
  windowHeight: number
): boolean {
  return (anchorTop ?? 0) > windowHeight / 2;
}
