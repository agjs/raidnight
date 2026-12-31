import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { and, eq, gt, inArray } from "drizzle-orm";

import { presetsFor, settingsOf, setSetting } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import {
  DEFAULT_MINIMUMS,
  DEFAULT_PRESET_SLUG,
} from "../../lib/priorities/priorities.constants";
import { availableWeights } from "../../lib/priorities/priorities";
import { reserveRules } from "../../lib/reserves/reserves";
import { DEFAULT_SETTINGS } from "../../lib/settings/settings";
import { nowMs } from "../../lib/time/now";
import { type Member } from "../../middleware/viewer.types";
import { SETTING_KEYS } from "./lead.constants";
import { type IPresetInput } from "./lead.types";
import { newPresetSlug, weightsFrom } from "./lead.utils";

// The preset with this slug, or nothing when there is none.
async function presetBySlug(slug: string) {
  const matches = await db()
    .select()
    .from(schema.priorityPresets)
    .where(eq(schema.priorityPresets.slug, slug));

  return matches.at(0);
}

// A setting value as the settings table or the defaults hold it: a number or text, anything else is not a value.
function settingValueOf(value: unknown): number | string | null {
  return typeof value === "number" || typeof value === "string" ? value : null;
}

export async function leadSettings(actor: Member) {
  const stored = await settingsOf(actor.communityId);

  return Object.fromEntries(
    SETTING_KEYS.map((key) => [
      key,
      settingValueOf(stored.get(key) ?? DEFAULT_SETTINGS[key]),
    ])
  );
}

export async function saveLeadSettings(
  actor: Member,
  values: Record<string, number | string>
) {
  const knownKeys: readonly string[] = SETTING_KEYS;

  for (const [key, value] of Object.entries(values)) {
    if (!knownKeys.includes(key)) {
      throw ApiErrors.badRequest(`unknown setting ${key}`);
    }

    await setSetting(actor.communityId, key, value);
  }

  await applyReserveRules(actor.communityId);

  return { ok: true };
}

/*
 * The community's reserve rules reach every raid of it that has not started, so a leader who allows double
 * reserves does not have to make the week's raids again. A raid that has started keeps the rules it was played by.
 * Picks already made stay as they are, also when the new rules would not allow them.
 */
async function applyReserveRules(communityId: string): Promise<void> {
  const rules = reserveRules(await settingsOf(communityId));

  await db()
    .update(schema.scheduledRaids)
    .set(rules)
    .where(
      and(
        eq(schema.scheduledRaids.communityId, communityId),
        inArray(schema.scheduledRaids.status, ["proposed", "confirmed"]),
        gt(schema.scheduledRaids.startsAt, new Date(nowMs()))
      )
    );
}

export async function presetList(actor: Member) {
  const rows = await presetsFor(actor.communityId, actor.id);

  return rows.map((preset) => ({
    slug: preset.slug,
    name: preset.name,
    about: preset.about,
    builtin: preset.ownerUserId === null,
    mine: preset.ownerUserId === actor.id,
    weights: availableWeights(preset.weights),
    minimums: preset.minimums,
    isDefault: (actor.defaultPresetSlug ?? DEFAULT_PRESET_SLUG) === preset.slug,
  }));
}

export async function addPreset(actor: Member, input: IPresetInput) {
  const weights = weightsFrom(input.weights);
  const slug = newPresetSlug();

  await db()
    .insert(schema.priorityPresets)
    .values({
      slug,
      name: input.name.trim(),
      about: input.about ?? null,
      ownerUserId: actor.id,
      communityId: actor.communityId,
      weights,
      minimums: input.minimums ?? DEFAULT_MINIMUMS,
    });

  return { slug };
}

export async function removePreset(actor: Member, slug: string) {
  const preset = await presetBySlug(slug);

  if (
    preset === undefined ||
    preset.ownerUserId !== actor.id ||
    preset.communityId !== actor.communityId
  ) {
    throw ApiErrors.notFound("no such preset of yours");
  }

  await db().transaction(async (tx) => {
    await tx
      .delete(schema.priorityPresets)
      .where(eq(schema.priorityPresets.slug, preset.slug));

    if (actor.defaultPresetSlug === preset.slug) {
      await tx
        .update(schema.memberships)
        .set({ defaultPresetSlug: null })
        .where(
          and(
            eq(schema.memberships.communityId, actor.communityId),
            eq(schema.memberships.userId, actor.id)
          )
        );
    }
  });

  return { ok: true };
}

export async function markDefaultPreset(actor: Member, slug: string) {
  const preset = await presetBySlug(slug);

  if (
    preset === undefined ||
    (preset.ownerUserId !== null &&
      (preset.ownerUserId !== actor.id ||
        preset.communityId !== actor.communityId))
  ) {
    throw ApiErrors.notFound("no such preset");
  }

  await db()
    .update(schema.memberships)
    .set({ defaultPresetSlug: preset.slug })
    .where(
      and(
        eq(schema.memberships.communityId, actor.communityId),
        eq(schema.memberships.userId, actor.id)
      )
    );

  void auditLogService.record({
    userId: actor.id,
    communityId: actor.communityId,
    action: AUDIT_ACTIONS.MEMBERSHIP_DEFAULT_PRESET_SET,
    resource: `preset:${preset.slug}`,
  });

  return { ok: true, default: preset.slug };
}
