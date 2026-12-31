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
  reference: "text-[12.5px] text-dim",
  split: "flex justify-between gap-4 [&>span:last-child]:shrink-0"
} as const;
