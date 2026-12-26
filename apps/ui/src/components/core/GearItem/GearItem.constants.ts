export const SLOT_NAME: Record<string, string> = {
  head: "Head",
  neck: "Neck",
  shoulder: "Shoulders",
  back: "Back",
  chest: "Chest",
  wrist: "Wrists",
  hands: "Hands",
  waist: "Waist",
  legs: "Legs",
  feet: "Feet",
  finger_1: "Ring",
  finger_2: "Ring",
  trinket_1: "Trinket",
  trinket_2: "Trinket",
  main_hand: "Main hand",
  off_hand: "Off hand",
  ranged: "Ranged"
};

export const TIP_WIDTH = 300;

/** The tooltip sits just right of and below the pointer; flipped when it would leave the window. */
export const POINTER_OFFSET = 18;
export const POINTER_ABOVE = 12;
/** Opened without a pointer, the tooltip sits under the item's row, indented past the icon. */
export const ROW_INDENT = 52;
export const ROW_GAP = 4;
export const WINDOW_EDGE = 8;

/** The picture of an item, or the plain square that stands in for a missing one. */
const GEAR_PICTURE = "size-10 flex-none rounded-lg bg-card-raised";

export const GEAR_CLASS = {
  picture: GEAR_PICTURE,
  none: `${GEAR_PICTURE} min-w-0`,
  text: "min-w-0",
  name: "block truncate text-[14.5px] underline-offset-[3px] group-hover:underline group-focus-visible:underline",
  slot: "mt-px block truncate text-[12.5px] text-dim",
  enchant: "text-[#7fd18c] not-italic",
  tip: "pointer-events-none fixed z-[80] w-[300px] max-w-[calc(100vw-16px)] rounded-[9px] border border-rule-strong bg-[#0e0e0d] px-[14px] py-3 shadow-[0_16px_40px_rgba(0,0,0,.6)]",
  body: "text-[13.5px] leading-[1.45] text-white",
  title: "mb-px text-[15.5px] font-bold",
  split: "flex justify-between gap-4",
  icon: 40
} as const;

/** The colour of each quality's name, as the game shows them on worn items. */
export const GEAR_QUALITY_CLASS: Record<string, string> = {
  poor: "text-[#9d9d9d]",
  common: "text-fg",
  uncommon: "text-[#5fd35a]",
  rare: "text-[#4f9cf7]",
  epic: "text-[#b672f5]",
  legendary: "text-[#ff9a3c]"
};

/** The classes of each kind of tooltip line. Plain lines carry none, as they always have. */
export const GEAR_LINE_CLASS: Record<
  "gold" | "green" | "dim" | "plain",
  string
> = {
  gold: "text-brass",
  green: "text-[#5fe07a]",
  dim: "text-dim",
  plain: ""
};
