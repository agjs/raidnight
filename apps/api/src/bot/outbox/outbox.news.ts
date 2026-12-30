import { and, eq, gt, inArray, isNull, like, not, or } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { type IOutboxRow } from "../compose/compose.types";
import {
  NEWS_KINDS,
  PLACE_KINDS,
  REMINDER_KINDS,
  SAME_NEWS_MS,
} from "./outbox.constants";

/*
 * News about a raid that newer news has overtaken (a raid created and moved in one night, asked and then
 * cancelled): only the latest goes out, so the player gets one message and not a pile. True when newer news
 * is waiting, or was already delivered.
 */
export async function isOvertakenByNewerNews(
  row: IOutboxRow
): Promise<boolean> {
  if (row.raidId === null || !NEWS_KINDS.includes(row.kind)) {
    return false;
  }

  const [newer] = await db()
    .select({ id: schema.outbox.id })
    .from(schema.outbox)
    .where(
      and(
        eq(schema.outbox.raidId, row.raidId),
        eq(schema.outbox.userId, row.userId),
        inArray(schema.outbox.kind, [
          row.kind,
          "raid-cancelled",
          "raid-restored",
        ]),
        isNull(schema.outbox.failedAt),
        gt(schema.outbox.id, row.id),
        /*
         * still waiting, or already delivered: rows are not always handled oldest first, and news that a newer
         * message has already told must not arrive after it. A newer row that was itself skipped does not count.
         */
        or(
          isNull(schema.outbox.sentAt),
          isNull(schema.outbox.lastError),
          not(like(schema.outbox.lastError, "skipped%"))
        )
      )
    )
    .limit(1);

  return newer !== undefined;
}

/*
 * A reminder that would land beside the message that gave the player their place (a raid settled within a day of
 * its start, or both held through the night): the two say the same role and bosses, so only the place message
 * goes out. True when one is waiting, or went out a short while ago.
 */
export async function isToldByPlaceMessage(
  row: IOutboxRow,
  nowMs: number
): Promise<boolean> {
  if (row.raidId === null || !REMINDER_KINDS.includes(row.kind)) {
    return false;
  }

  const [told] = await db()
    .select({ id: schema.outbox.id })
    .from(schema.outbox)
    .where(
      and(
        eq(schema.outbox.raidId, row.raidId),
        eq(schema.outbox.userId, row.userId),
        inArray(schema.outbox.kind, PLACE_KINDS),
        isNull(schema.outbox.failedAt),
        or(
          isNull(schema.outbox.sentAt),
          and(
            gt(schema.outbox.sentAt, new Date(nowMs - SAME_NEWS_MS)),
            or(
              isNull(schema.outbox.lastError),
              not(like(schema.outbox.lastError, "skipped%"))
            )
          )
        )
      )
    )
    .limit(1);

  return told !== undefined;
}
