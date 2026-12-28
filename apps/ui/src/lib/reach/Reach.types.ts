import type { GetBody } from "@/lib/api/client.types";

/** Whether the bot can message the signed-in player, as the server says it. */
export type IMyReach = GetBody<"/api/me/reach">;

export type ReachState = IMyReach["state"];

/** What the one button beside the notice does: go through Discord's sign-in again, or open Discord's own help. */
export type ReachAction = "reconnect" | "help";

/** The line a player the bot cannot reach is shown: why, and the one thing that fixes it (none when nothing does). */
export interface IReachNotice {
  text: string;
  action: ReachAction | null;
}

/** The players of a community the bot cannot message, for its leaders. */
export interface IUnreachable {
  names: string[];
  /** How many players the community has in all. */
  players: number;
}

/** The leader's line in pieces: the words before, then the players (a count that opens to names, or the names). */
export interface IUnreachableLine {
  before: string;
  who: string;
  /** The names behind the count; null when the line names them itself. */
  names: string | null;
}
