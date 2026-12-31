export const COPY = {
  title: "Past raids",
  more: "Show more",
  recorded: "Recorded",
  separator: " · "
} as const;

/** The reader's own outcome at a past raid, by the server's word for it. */
export const MINE: Record<string, string> = {
  attended: "You played",
  late: "You played, late",
  no_show: "You did not come",
  cancelled_in_time: "You cancelled in time",
  benched: "You were on the bench"
};
