import { and, asc, desc, eq } from "drizzle-orm";

import { type IAttendanceEntry } from "./lead.types";
import { raidById } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { nowMs } from "../../lib/time/now";
import { type Member } from "../../middleware/viewer.types";

export async function attendanceOf(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);
  const rows = await db()
    .select({
      characterId: schema.raidRoster.characterId,
      benched: schema.raidRoster.benched,
      name: schema.characters.firstName,
      cls: schema.characters.class,
      result: schema.attendanceRecords.result,
      markedByUserId: schema.attendanceRecords.markedByUserId,
    })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .leftJoin(
      schema.attendanceRecords,
      and(
        eq(schema.attendanceRecords.raidId, schema.raidRoster.raidId),
        eq(schema.attendanceRecords.characterId, schema.raidRoster.characterId)
      )
    )
    .where(eq(schema.raidRoster.raidId, raid.id))
    .orderBy(asc(schema.characters.firstName));

  return rows
    .filter((row) => !row.benched)
    .map((row) => ({
      characterId: row.characterId,
      name: row.name,
      cls: row.cls,
      result: row.result,
      markedByLeader: row.markedByUserId !== null,
    }));
}

export async function saveAttendance(
  actor: Member,
  raidId: string,
  entries: IAttendanceEntry[]
) {
  const raid = await raidById(raidId, actor);
  const markedAt = new Date(nowMs());

  await db().transaction(async (tx) => {
    for (const entry of entries) {
      await tx
        .insert(schema.attendanceRecords)
        .values({
          raidId: raid.id,
          characterId: entry.characterId,
          result: entry.result,
          markedByUserId: actor.id,
          markedAt,
        })
        .onConflictDoUpdate({
          target: [
            schema.attendanceRecords.raidId,
            schema.attendanceRecords.characterId,
          ],
          set: {
            result: entry.result,
            markedByUserId: actor.id,
            markedAt,
          },
        });
    }
  });

  return { saved: entries.length };
}

export async function decisionsOf(raidId: string) {
  const rows = await db()
    .select()
    .from(schema.decisions)
    .where(eq(schema.decisions.raidId, raidId))
    .orderBy(desc(schema.decisions.createdAt));

  return rows.map((decision) => ({
    id: decision.id,
    kind: decision.kind,
    subjectCharacterId: decision.subjectCharacterId,
    createdAt: decision.createdAt.toISOString(),
    record: decision.record,
  }));
}
