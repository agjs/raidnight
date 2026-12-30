/** One coming day the player usually raids on: tapped, it is away for that date only. */
export interface IDayAwayView {
  date: string;
  weekday: string;
  day: string;
  away: boolean;
  /** What a screen reader says: the whole date. */
  label: string;
  toggle: () => void;
}

export interface IDaysAwayView {
  days: IDayAwayView[];
}
