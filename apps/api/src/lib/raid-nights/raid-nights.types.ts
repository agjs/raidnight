/** A moment that comes back every week, in UTC. weekday: 0 is Sunday, as `Date` counts. */
export interface IWeeklyReset {
  weekday: number;
  hour: number;
}

/** How far a raid had come before one of its nights: what its message says about it. */
export interface INightProgress {
  // 2 for the first night that continues a raid
  night: number;
  down: number;
  bosses: number;
  // when the night before this one started
  before: number;
}
