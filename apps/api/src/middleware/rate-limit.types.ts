/*
 * A small in-memory rate limit for the API: a fixed window per caller and kind of request. One process serves
 * Raid Night, so memory is enough; behind several processes this would move to Postgres.
 *  - every /api request: generous, to stop a runaway client
 *  - writes: tighter
 *  - sign-in and starting or asking to join a community: tightest, they are the ones worth abusing
 */
export interface IRule {
  name: string;
  limit: number;
  windowMs: number;
}
