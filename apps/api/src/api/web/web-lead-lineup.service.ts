import { LINE_UP_KEYS } from "./web.constants";
import { lineUpsOf, textOf } from "./web-lead.utils";
import { type ILineUpSettings } from "./web-lead.types";
import { settingsOf } from "../raids";
import { db, type ITransaction } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { nowMs } from "../../lib/time/now";
import { type Member } from "../../middleware/viewer.types";

export async function lineUpSettingsOf(
  viewer: Member
): Promise<ILineUpSettings> {
  const stored = await settingsOf(viewer.communityId);

  return {
    lineUps: lineUpsOf(stored.get("lineUps")),
    askAboutChanges: textOf(stored.get("askAboutChanges")),
    proposeTimes: textOf(stored.get("proposeTimes")),
  };
}

/*
 * Writes one community setting. Same upsert as the raids' setting writer, inside the caller's transaction
 * (that writer cannot take a transaction yet).
 */
async function upsertSetting(
  tx: ITransaction,
  communityId: string,
  key: string,
  value: unknown
): Promise<void> {
  const updatedAt = new Date(nowMs());

  await tx
    .insert(schema.settings)
    .values({ communityId, key, value, updatedAt })
    .onConflictDoUpdate({
      target: [schema.settings.communityId, schema.settings.key],
      set: { value, updatedAt },
    });
}

// Saves the three line-up settings together, so a leader never sees half of them changed.
export async function saveLineUpSettings(
  viewer: Member,
  body: ILineUpSettings
) {
  const values: Record<(typeof LINE_UP_KEYS)[number], unknown> = {
    lineUps: body.lineUps,
    askAboutChanges: body.askAboutChanges,
    proposeTimes: body.proposeTimes,
  };

  await db().transaction(async (tx) => {
    for (const key of LINE_UP_KEYS) {
      await upsertSetting(tx, viewer.communityId, key, values[key]);
    }
  });

  return { ok: true };
}
