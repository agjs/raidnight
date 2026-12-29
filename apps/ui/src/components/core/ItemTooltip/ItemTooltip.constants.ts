/** The colour of each quality, as the game shows them. */
export const QUALITY_COLOUR = {
  epic: "#c77dff",
  rare: "#5aa9ff",
  uncommon: "#6fd58a",
  legendary: "#ff9a3d",
  common: "#f5f2e9",
  poor: "#9d9d9d",
  unknown: "#f5f2e9"
} as const;

/** The colour of an item name when its quality is not one the page knows. */
export const DEFAULT_ITEM_COLOUR = "#f5f2e9";

/** The classes of each kind of tooltip line. Plain lines carry none, as they always have. */
export const TOOLTIP_LINE_CLASS = {
  gold: "text-brass",
  green: "text-[#5fe07a]",
  muted: "mt-2 text-[12.5px] text-dim",
  plain: ""
} as const;

export const ITEM_TOOLTIP_CLASS = {
  body: "text-[13.5px] leading-[1.45] text-white",
  name: "mb-px text-[15.5px] font-bold",
  split: "flex justify-between gap-4"
} as const;

/** Tooltips keep this many pixels from the window's edges. */
export const TIP_EDGE = 8;

/** The width a tooltip needs, with the edge it must keep from the window. */
export const TIP_WIDTH_WITH_EDGE = 308;
