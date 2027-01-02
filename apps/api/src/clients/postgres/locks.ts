import { sql } from "drizzle-orm";
import { type ITransaction } from "./connection";

/*
 * Transaction-scoped advisory locks: they serialise one critical section each and are released at commit.
 * Raw SQL, so they live with the other raw SQL in this folder.
 */

// One lock per raid: offers for the same raid are claimed one after the other.
export async function lockRaidOffers(
  tx: ITransaction,
  raidId: string
): Promise<void> {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${raidId}))`);
}

// One lock per player: two answers from the same player cannot both become a yes.
export async function lockPlayerAnswers(
  tx: ITransaction,
  userId: string
): Promise<void> {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${userId}))`);
}

// One lock per raid: two leaders asking for players at the same moment ask each player once.
export async function lockRaidCalls(
  tx: ITransaction,
  raidId: string
): Promise<void> {
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtext(${`call:${raidId}`}))`
  );
}
