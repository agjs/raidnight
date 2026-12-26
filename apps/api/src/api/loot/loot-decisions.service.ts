import { type IDecisionInput } from "./loot-decisions.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";

// Appends one line to the decision record a player or leader can read back later.
export async function recordDecision(input: IDecisionInput): Promise<void> {
  await db().insert(schema.decisions).values(input);
}
