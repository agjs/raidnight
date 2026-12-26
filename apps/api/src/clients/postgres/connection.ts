import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { env } from "../../config/env";

export function connect(url: string = env.DATABASE_URL) {
  const client = postgres(url, { max: 10, onnotice: () => undefined });

  return { client, db: drizzle(client, { schema }) };
}

export type Db = ReturnType<typeof connect>["db"];

// The handle a transaction callback receives: writes inside a transaction go through it, never through db().
export type ITransaction = Parameters<Parameters<Db["transaction"]>[0]>[0];

// Writes that may run inside a caller's transaction take this; without one they use db().
export type IDbHandle = Db | ITransaction;

// The process-wide connection, opened on first use so tests can point DATABASE_URL first.
let current: ReturnType<typeof connect> | undefined;

export function db(): Db {
  current ??= connect();

  return current.db;
}

export async function closeDb() {
  if (current) {
    await current.client.end();
  }

  current = undefined;
}
