export interface IReadingLimiter {
  /** True, and the read is counted, when this player may have one more message read now. */
  take: (userId: string, nowMs: number) => boolean;
}
