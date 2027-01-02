/** The space between the anchor and the box. */
export const GAP = 6;

/** The space between a name and the tooltip beside it. */
export const TIP_GAP = 8;

/** The box never comes closer to the window's edge than this. */
export const EDGE = 8;

/** How wide the box is unless it is told otherwise: a menu's width. */
export const WIDTH = 340;

/** The box is never taller than this, however much room there is. */
export const MAX_HEIGHT = 560;

/*
 * What it holds scrolls inside itself when the window is short (`Menu floating` does). On a phone it is a sheet at the bottom of the screen:
 * those classes beat the position the hook writes inline.
 */
export const POPOVER_CLASS = {
  box: "z-40 flex max-w-[92vw] flex-col",
  sheet:
    "max-[700px]:inset-x-2! max-[700px]:top-auto! max-[700px]:bottom-2! max-[700px]:max-h-[62vh]! max-[700px]:w-auto max-[700px]:max-w-none max-[700px]:transform-none!"
} as const;

/**
 * The tooltip of a name, drawn over the page: an item's, a buff's. Shown by hover it lets the pointer through;
 * pinned by a click or a tap, what it holds can be pressed.
 */
export const TIP_CLASS = {
  box: "fixed z-[80] w-[300px] max-w-[calc(100vw-16px)] rounded-[9px] border border-rule-strong bg-[#0e0e0d] px-[14px] py-3 shadow-[0_16px_40px_rgba(0,0,0,.6)]",
  pinned: "pointer-events-auto",
  hover: "pointer-events-none",
  body: "text-[13.5px] leading-[1.45] text-white",
  name: "mb-px block text-[15.5px] font-bold"
} as const;
