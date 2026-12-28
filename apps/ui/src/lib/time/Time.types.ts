export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

/**
 * One quarter of an hour of the usual raid times: its weekday and the minute of the day it starts at.
 * { day: "Tue", minute: 1350 } is Tuesday 22:30 to 22:45.
 */
export interface IUsualSlot {
  day: Weekday;
  minute: number;
}
