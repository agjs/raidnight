export const COPY = {
  heading: "Raid buffs",
  missing: "Missing",
  notCounted: "Not counted",
  needs: "Needs ",
  ifMark: " (if)",
  ifLead: "counted if ",
  has: " has ",
  sameAs: "the same as ",
  countedOnce: ", counted once",
  assumed: "Talent assumed from the spec, not read from the game yet.",
  unknown: "A player"
} as const;

/** The numbers of a buff in its tooltip: the green of an effect line, as on an item. */
export const BUFF_NUMBERS = "block text-[#5fe07a]";

/** Who runs a buff and for whom, under its numbers: the quiet last line of a tooltip. */
export const BUFF_WHO = "mt-2 block text-[12.5px] text-dim [&_b]:text-fg";

/** The section: what is missing first, then a row per player with their buffs as pills, then what is not counted. */
export const RAID_BUFFS_CLASS = {
  section: "mt-[30px] mb-[26px] text-[13.5px] leading-[1.45]",
  // a group of pills under a small label: what is missing, what is not counted
  missing:
    "mb-4 grid grid-cols-[92px_minmax(0,1fr)] items-baseline gap-x-3 [&_button]:bg-bad/[.16] [&_button]:text-bad [&_button]:hover:bg-bad/[.24]",
  asides: "mt-4 grid grid-cols-[92px_minmax(0,1fr)] items-baseline gap-x-3",
  label: "text-[12.5px] font-bold text-muted",
  lines: "flex min-w-0 flex-wrap items-center gap-1.5",
  // two lists side by side, each its own height: a player with three totems leaves no gap beside them
  list: "m-0 grid items-start gap-x-10 gap-y-2 min-[900px]:grid-cols-2",
  column: "flex min-w-0 flex-col gap-2",
  row: "grid grid-cols-[92px_minmax(0,1fr)] items-baseline gap-x-3",
  name: "truncate font-bold",
  runs: "m-0 flex min-w-0 flex-wrap items-center gap-1.5",
  buff: "inline-flex max-w-full"
} as const;
