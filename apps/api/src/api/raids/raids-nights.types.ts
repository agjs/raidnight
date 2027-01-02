import { type RaidRow } from "./raids-detail.types";

/** One night of a raid, as far as the other nights need to know it. */
export type INight = Pick<
  RaidRow,
  "id" | "startsAt" | "leaderUserId" | "continuesRaidId"
>;

/** Which night of its raid a raid is, and the nights before and after it. */
export interface INightsView {
  number: number;
  earlier: { id: string; startsAt: string } | null;
  later: { id: string; startsAt: string } | null;
  canContinue: boolean;
}
