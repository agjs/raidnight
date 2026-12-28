import { eq } from "drizzle-orm";
import { requireFirst } from "../../../lib/collections/require";
import { BUILTIN_PRESETS } from "../../../lib/priorities/priorities";
import { type ITransaction } from "../connection";
import * as schema from "../schema";

export type ISampleRaidStatus = "proposed" | "confirmed" | "done";

export interface ISampleRaidInput {
  key: string;
  startsAt: number;
  lengthHours: number;
  status: ISampleRaidStatus;
  leaderUserId: string;
  options: number;
  /** When a raid that is not only proposed was confirmed. */
  confirmedAt: number;
}

/** The balanced built-in priorities, as a raid started by a leader stores them. */
export function balancedPriorities() {
  return {
    weights: { ...BUILTIN_PRESETS[0].weights },
    minimums: { gearMin: null, noShowsAllowed: 1, longestWaitSpots: 2 },
  };
}

/** Writes a scheduled raid and returns its id. Done raids keep no preset or priorities: they were decided then. */
export async function insertScheduledRaid(
  tx: ITransaction,
  communityId: string,
  input: ISampleRaidInput
): Promise<string> {
  const isDone = input.status === "done";
  const raid = requireFirst(
    await tx
      .insert(schema.scheduledRaids)
      .values({
        communityId,
        raidKey: input.key,
        startsAt: new Date(input.startsAt),
        lengthHours: input.lengthHours,
        status: input.status,
        leaderUserId: input.leaderUserId,
        options: input.options,
        presetSlug: isDone ? null : "balanced",
        priorities: isDone ? null : balancedPriorities(),
        confirmedAt:
          input.status === "proposed" ? null : new Date(input.confirmedAt),
        reserveLimit: 2,
      })
      .returning({ id: schema.scheduledRaids.id }),
    "r"
  );

  return raid.id;
}

/** The bosses of a raid in fight order, as they are stored. */
export async function bossesOf(tx: ITransaction, raidKey: string) {
  return tx
    .select()
    .from(schema.bosses)
    .where(eq(schema.bosses.raidKey, raidKey))
    .orderBy(schema.bosses.position);
}
