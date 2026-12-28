/*
 * The Monday check and the day picker (one week only). Ranges come from the player's usual times,
 * already in their own zone. from and until are minutes of the day, on the quarter hour: 1350 is 22:30.
 */
export interface IUsualRange {
  day: string;
  from: number;
  until: number;
}

export interface IDayChoice {
  date: string;
  label: string;
}

/** One row of the usual times: the days that share the same times, and those times. */
export interface IWeekRow {
  days: string;
  times: string;
}
