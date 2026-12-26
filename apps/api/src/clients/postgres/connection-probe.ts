import { sql } from "drizzle-orm";
import { db } from "./connection";

// Resolves when the database answers a trivial query; used by the health check.
export async function pingDatabase(): Promise<void> {
  await db().execute(sql`select 1`);
}
