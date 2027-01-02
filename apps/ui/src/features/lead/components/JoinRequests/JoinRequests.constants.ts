export const COPY = {
  singleHeadline: "1 person asks to join",
  manyHeadlineSuffix: " people ask to join",
  noCharacter: "No character yet",
  charactersSeparator: " · ",
  appliesWith: "Applies with ",
  decline: "Decline",
  accept: "Accept",
  declinedSuffix: " was declined.",
  acceptedSuffix: " is in."
} as const;

/** The note between two hairlines that holds the join requests. */
export const CALLOUT_CLASS =
  "m-0 mb-[22px] flex items-start gap-3.5 rounded-none border-y border-hairline bg-none py-3.5 max-[640px]:flex-wrap";

/** The brass icon at the start of the note. */
export const CALLOUT_ICON_CLASS =
  "inline-grid flex-none place-items-center rounded-none bg-none text-brass [&_.ico]:size-5";

/** The dim lines under a request's name. */
export const CALLOUT_META_CLASS =
  "mt-0.5 block text-[13px] leading-[1.45] text-muted";

/** One request: a row of the note, with no hairline of its own. */
export const REQUEST_ROW_CLASS =
  "relative m-0 flex min-h-[60px] w-full items-center gap-2 max-[640px]:flex-wrap max-[640px]:[&>div]:basis-full border-0 px-0 pt-2.5 pb-0 text-left text-fg-soft no-underline [font:inherit]";

/** What the person wrote, set a little smaller than a page's text and never taller than a few lines at once. */
export const REQUEST_MESSAGE_CLASS =
  "mt-1.5 max-h-[260px] overflow-y-auto [overflow-wrap:anywhere] [&>div]:text-[14.5px] [&_p:last-child]:mb-0";
