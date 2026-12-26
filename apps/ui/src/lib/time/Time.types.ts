export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

/** One hour of the usual raid-times grid, e.g. { day: "Tue", hour: 20 }. */
export interface IUsualSlot {
  day: Weekday;
  hour: number;
}
