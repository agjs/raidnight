import { eq } from "drizzle-orm";

import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { gearBarOf, isGearStep } from "../../lib/gear/gear-bar";

/*
 * The gear bar where a raid is set up: a request names a step by its score, and a raid whose leader named none
 * starts with the bar of that leader's default preset.
 */

/** A step score from a request: null for no bar. Anything that is not a step is refused, never rounded. */
export function gearStepFrom(score: number | null): number | null {
  if (score !== null && !isGearStep(score)) {
    throw ApiErrors.badRequest("that is not one of the gear steps");
  }

  return score;
}

/** The bar a leader's new raid starts with: the one of their default preset, when that has one. */
export async function defaultGearMinOf(
  presetSlug: string | null
): Promise<number | null> {
  if (presetSlug === null) {
    return null;
  }

  const [preset] = await db()
    .select({ minimums: schema.priorityPresets.minimums })
    .from(schema.priorityPresets)
    .where(eq(schema.priorityPresets.slug, presetSlug));

  return gearBarOf(preset?.minimums.gearMin)?.score ?? null;
}
