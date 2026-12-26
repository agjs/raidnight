/*
 * The leader settings, read and written as the settings screen does: the rules and the line-ups together.
 */
import { unwrap } from "@/lib/api/client";

import {
  toLeaderSettings,
  toLineUpSettingsBody,
  toSettingsBody
} from "@/features/lead/Lead.settings.utils";
import type { ILeaderSettings } from "@/features/lead/Lead.types";

import type { TSmokeClient } from "./clients";

export async function readSettings(
  api: TSmokeClient
): Promise<ILeaderSettings> {
  const [s, lineUps] = await Promise.all([
    unwrap(api.GET("/api/lead/settings")),
    unwrap(api.GET("/api/lead/line-up-settings"))
  ]);

  return toLeaderSettings(s, lineUps);
}

export async function writeSettings(
  api: TSmokeClient,
  settings: ILeaderSettings
): Promise<void> {
  await api.PUT("/api/lead/settings", { body: toSettingsBody(settings) });
  await api.PUT("/api/lead/line-up-settings", {
    body: toLineUpSettingsBody(settings)
  });
}
