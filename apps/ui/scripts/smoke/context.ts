/*
 * What every section of the smoke test gets: the four signed-in clients, the two raid ids and the check runner.
 */
import type { TSmokeClient } from "./clients";
import type { CheckFn } from "./runner";

export interface ISmokeContext {
  origin: string;
  /** Quill: a member. */
  member: TSmokeClient;
  /** Vexa: a leader. */
  leader: TSmokeClient;
  /** Brakk: an admin. */
  admin: TSmokeClient;
  /** Mendra: signs out during the run. */
  other: TSmokeClient;
  /** Hyjal Summit's scheduled-raid id, found on the calendar. */
  hyjalId: string;
  /** Barrow Deeps' scheduled-raid id, found on the calendar. */
  barrowId: string;
  check: CheckFn;
}
