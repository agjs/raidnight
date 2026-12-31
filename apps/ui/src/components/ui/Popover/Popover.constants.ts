/** The space between the anchor and the box. */
export const GAP = 6;

/** The space between a name and the tooltip beside it. */
export const TIP_GAP = 8;

/** The box never comes closer to the window's edge than this. */
export const EDGE = 8;

/** How wide the box is unless it is told otherwise: a menu's width. */
export const WIDTH = 340;

/** The box is never taller than this, however much room there is. */
export const MAX_HEIGHT = 480;

/*
 * What it holds scrolls inside itself when the window is short (`Menu floating` does). On a phone it is a sheet at the bottom of the screen:
 * those classes beat the position the hook writes inline.
 */
export const POPOVER_CLASS = {
  box: "z-40 flex max-w-[92vw] flex-col",
  sheet:
    "max-[700px]:inset-x-2! max-[700px]:top-auto! max-[700px]:bottom-2! max-[700px]:max-h-[62vh]! max-[700px]:w-auto max-[700px]:max-w-none max-[700px]:transform-none!"
} as const;
