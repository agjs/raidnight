/*
 * A step is a row where there is room and a stack where there is not. It measures the box it is in (`@container`,
 * set by the list of steps), not the window, so the same step fits the Organize page and the raid page's drawer.
 */
export const ORG_SEC =
  "flex items-center gap-[18px] py-5 border-t border-hairline first-of-type:border-t-0 @max-[640px]:flex-wrap";
export const ORG_N =
  "flex-none grid place-items-center w-[30px] h-[30px] border-[1.5px] border-rule-strong rounded-full text-[13.5px] font-extrabold text-brass";
export const ORG_TEXT = "flex-1 min-w-0";
export const ORG_STATE =
  "mt-[3px] mb-0 text-[14.5px] text-fg-soft [&_b]:text-fg";
export const ORG_HOW = "mt-1 mb-0 text-[13px] text-dim";
// nothing is drawn, and no room is kept, while the notice has nothing to say
export const ORG_NOTICE = "mt-2 empty:hidden";
export const ORG_TOOLS =
  "flex flex-wrap gap-2 justify-end @max-[640px]:w-full @max-[640px]:justify-start @max-[640px]:pl-12";
