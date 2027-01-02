import { and, desc, eq } from "drizzle-orm";
import { type DecisionView, type IDecisionRow } from "./standing-why.types";
import { isStoredRoster, plainExplanation } from "./standing-why.utils";
import { db } from "../../clients/postgres/connection";
import { raidTitle } from "../../clients/postgres/raid-title";
import * as schema from "../../clients/postgres/schema";
import { explainRoster } from "../../lib/explain/explain";
import { type IExplanation } from "../../lib/explain/explain.types";

// Loads stored decisions about a player and explains them. The web route and the bot's /why both call this.
/** Every decision about one character, newest first. */
export async function decisionsAbout(
  characterId: string
): Promise<DecisionView[]> {
  const rows = await db()
    .select()
    .from(schema.decisions)
    .where(eq(schema.decisions.subjectCharacterId, characterId))
    .orderBy(desc(schema.decisions.createdAt));

  const views = await Promise.all(rows.map((row) => viewOf(row, characterId)));

  return views.filter((view): view is DecisionView => view !== null);
}

/** The "Why?" answer for one decision, only for the character it is about. */
export async function whyDecision(
  decisionId: string,
  characterId: string
): Promise<DecisionView | null> {
  const [row] = await db()
    .select()
    .from(schema.decisions)
    .where(
      and(
        eq(schema.decisions.id, decisionId),
        eq(schema.decisions.subjectCharacterId, characterId)
      )
    );

  return row ? viewOf(row, characterId) : null;
}

async function viewOf(
  row: IDecisionRow,
  characterId: string
): Promise<DecisionView | null> {
  const raidName = await raidNameOf(row.raidId);
  const explanation = explainStored(row, characterId, raidName);

  if (explanation === null) {
    return null;
  }

  return {
    ...explanation,
    id: row.id,
    raidId: row.raidId,
    raidName,
    kind: row.kind,
    createdAt: row.createdAt.toISOString(),
  };
}

async function raidNameOf(raidId: string | null): Promise<string> {
  if (raidId === null) {
    return "";
  }

  const [row] = await db()
    .select({ name: raidTitle })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.raids,
      eq(schema.raids.key, schema.scheduledRaids.raidKey)
    )
    .where(eq(schema.scheduledRaids.id, raidId));

  return row?.name ?? "";
}

/*
 * One stored decision, explained for the player it is about. Roster decisions are worked out from the
 * record; other kinds carry their own title and rule lines.
 */
export function explainStored(
  row: IDecisionRow,
  subjectId: string,
  raidName: string
): IExplanation | null {
  return row.kind === "roster" && isStoredRoster(row.record)
    ? explainRoster(row.record, subjectId, raidName)
    : plainExplanation(row.record, row.kind);
}
