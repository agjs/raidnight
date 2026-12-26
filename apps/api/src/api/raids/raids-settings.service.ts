import { and, eq } from "drizzle-orm";
import { db, type IDbHandle } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { nowMs } from "../../lib/time/now";

// A stored setting is free-form JSON. It is read as the kind of its fallback; anything else falls back.
function isSameKind<T>(value: unknown, fallback: T): value is T {
  return typeof value === typeof fallback;
}

export async function getSetting<T>(
  communityId: string,
  key: string,
  fallback: T
): Promise<T> {
  const [row] = await db()
    .select()
    .from(schema.settings)
    .where(
      and(
        eq(schema.settings.communityId, communityId),
        eq(schema.settings.key, key)
      )
    );

  return row && isSameKind(row.value, fallback) ? row.value : fallback;
}

export async function settingsOf(
  communityId: string
): Promise<Map<string, unknown>> {
  const rows = await db()
    .select()
    .from(schema.settings)
    .where(eq(schema.settings.communityId, communityId));

  return new Map(rows.map((entryRow) => [entryRow.key, entryRow.value]));
}

export async function setSetting(
  communityId: string,
  key: string,
  value: unknown,
  handle: IDbHandle = db()
): Promise<void> {
  await handle
    .insert(schema.settings)
    .values({ communityId, key, value, updatedAt: new Date(nowMs()) })
    .onConflictDoUpdate({
      target: [schema.settings.communityId, schema.settings.key],
      set: { value, updatedAt: new Date(nowMs()) },
    });
}
