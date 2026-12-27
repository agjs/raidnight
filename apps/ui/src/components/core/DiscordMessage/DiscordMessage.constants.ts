export const COPY = {
  label: "Example of a Discord message from Raid Night",
  who: "Raid Night",
  // the tag Discord puts after the name of an app that writes to you
  app: "App"
} as const;

// no card: the picture and the words sit on the page, as a message does in Discord
export const DM = "flex cursor-default gap-3 select-none";
export const DM_IMG = "size-9 flex-none rounded-full";
export const DM_BODY = "min-w-0 flex-1";
export const DM_WHO = "flex items-center gap-x-2";
export const DM_WHO_B = "text-[15px] leading-[1.3] whitespace-nowrap text-fg";
export const DM_WHO_APP =
  "rounded-[4px] bg-brass/15 px-[5px] py-[3px] text-[9.5px] leading-none font-extrabold tracking-[.1em] text-brass uppercase";
export const DM_WHO_TIME =
  "text-[12px] leading-none font-medium text-dim tabular-nums";
export const DM_TEXT =
  "m-0 mt-1 text-[15px] leading-[1.5] text-fg-soft [&_b]:text-fg";
export const DM_BTNS = "mt-3 flex flex-wrap gap-2";

// a button's place in the row; on an answered message the answers not given fade, as they do in Discord
export const DM_BTN = "inline-flex";
export const DM_BTN_FADED = "opacity-40";
