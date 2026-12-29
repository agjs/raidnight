export const ITEM_NAME_CLASS = {
  // the wrapper of the name: the size of the text, and whether it is on a line of its own
  size: { md: "text-[15px]", small: "text-[14.5px]" },
  block: "block",
  inline: "inline",
  // a tooltip shown by hover lets the pointer through; pinned by a click or a tap, its link can be pressed
  tipPinned: "pointer-events-auto",
  tipHover: "pointer-events-none",
  tip: "fixed z-[80] w-[300px] max-w-[calc(100vw-16px)] rounded-[9px] border border-rule-strong bg-[#0e0e0d] px-[14px] py-3 shadow-[0_16px_40px_rgba(0,0,0,.6)]"
} as const;

/** The gap between a name and the tooltip under it. */
export const TIP_GAP = 8;
