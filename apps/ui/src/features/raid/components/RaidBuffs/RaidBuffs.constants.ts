export const COPY = {
  heading: "Raid buffs",
  no: "No ",
  needs: "needs ",
  then: ", ",
  ifLead: ": if ",
  has: " has ",
  sameAs: ": the same as ",
  countedOnce: ", counted once",
  assumedMark: "*",
  assumedNote: "* Talent assumed from the spec: not read from the game yet.",
  unknown: "A player"
} as const;

/** The numbers of a buff in its tooltip: the green of an effect line, as on an item. */
export const BUFF_NUMBERS = "block text-[#5fe07a]";

/** Who runs a buff and for whom, under its numbers: the quiet last line of a tooltip. */
export const BUFF_WHO = "mt-2 block text-[12.5px] text-dim [&_b]:text-fg";
