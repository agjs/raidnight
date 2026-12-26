export const RARITY_COLOUR: Record<string, string> = {
  uncommon: "#6fd58a",
  rare: "#5aa9ff",
  epic: "#c77dff",
  legendary: "#ff9a3d"
};

export const CRAFT_COPY = {
  notCrafted: "Not crafted by players",
  nobodyMakes: "Nobody here makes it yet.",
  madeFrom: "Made from",
  madeHere: "Made here by",
  useLabel: "Use: "
} as const;

export const CRAFT_CLASS = {
  // the wrapper of the recipe's name; `craftname` is the hook the crafting lists select by
  name: "craftname text-[15.5px]",
  tip: "pointer-events-none fixed z-[80] w-[300px] max-w-[calc(100vw-16px)] px-[14px] py-3 rounded-[9px] border border-rule-strong bg-[#0e0e0d] shadow-[0_16px_40px_rgba(0,0,0,.6)]",
  body: "text-[13.5px] leading-[1.45] text-white",
  head: "flex items-center gap-2.5 mb-1.5 [&_img]:flex-none [&_img]:rounded-[6px] [&_img]:border [&_img]:border-rule",
  title: "mb-px text-[15.5px] font-bold text-fg",
  type: "text-dim",
  needs: "mt-1.5 text-fg-soft",
  needsType: "block text-[12.5px] text-dim",
  source: "mt-1.5 text-brass",
  makers: "flex flex-wrap gap-x-2.5 gap-y-0.5 mt-2 text-[13px]",
  makersType: "flex-[0_0_100%] text-[12.5px] text-dim",
  nobody: "mt-2 text-[12.5px] text-dim",
  effect: "text-[#5fe07a]"
} as const;

/** The lines that describe an effect the player uses, as opposed to a plain description. */
export const EFFECT_LINE_PATTERN = /^(Use|Equip|Chance on hit|Permanently)\b/;

/** The gap between the name and its tooltip, and the room a tooltip needs at the bottom of the window. */
export const TIP_GAP = 8;
export const TIP_BOTTOM_ROOM = 320;
