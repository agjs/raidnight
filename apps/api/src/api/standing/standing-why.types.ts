import type * as schema from "../../clients/postgres/schema";
import { type IExplanation } from "../../lib/explain/explain.types";

// Loads stored decisions about a player and explains them. The web route and the bot's /why both call this.
export type DecisionView = IExplanation & {
  id: string;
  raidId: string | null;
  raidName: string;
  kind: string;
  createdAt: string;
};

export type IDecisionRow = typeof schema.decisions.$inferSelect;
