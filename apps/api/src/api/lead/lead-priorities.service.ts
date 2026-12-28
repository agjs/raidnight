import { eq } from "drizzle-orm";

import { refreshRoster } from "./lead-roster.service";
import { runRoster } from "./lead-roster-run.service";
import { type IPrioritiesInput, type IPrioritySnapshot } from "./lead.types";
import { prioritiesOf, weightsFrom } from "./lead.utils";
import { raidById } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { DEFAULT_MINIMUMS } from "../../lib/priorities/priorities.constants";
import {
  AVAILABLE_FACTORS,
  availableWeights,
} from "../../lib/priorities/priorities";
import { type Member } from "../../middleware/viewer.types";

// Priorities from a saved preset of this community, or from the weights sent with the request.
async function snapshotFor(
  input: IPrioritiesInput
): Promise<IPrioritySnapshot> {
  const presetSlug = input.presetSlug ?? "";

  if (presetSlug === "") {
    return {
      weights: weightsFrom(input.weights ?? {}),
      minimums: input.minimums ?? DEFAULT_MINIMUMS,
      presetSlug: null,
    };
  }

  const matches = await db()
    .select()
    .from(schema.priorityPresets)
    .where(eq(schema.priorityPresets.slug, presetSlug));
  const preset = matches.at(0);

  if (preset === undefined) {
    throw ApiErrors.notFound("no such preset");
  }

  return {
    weights: preset.weights,
    minimums: preset.minimums,
    presetSlug: preset.slug,
  };
}

export async function setPriorities(
  actor: Member,
  raidId: string,
  body: IPrioritiesInput
) {
  const raid = await raidById(raidId, actor);
  const picked = await snapshotFor(body);
  /*
   * The gear bar is the raid's own, set where the raid is set up and on its page. A preset says who plays first; its
   * gear minimum is only what a new raid starts with, so picking a preset never moves the bar of a raid that has one.
   */
  const snapshot =
    picked.presetSlug === null
      ? picked
      : {
          ...picked,
          minimums: {
            ...picked.minimums,
            gearMin: prioritiesOf(raid).minimums.gearMin,
          },
        };

  await db()
    .update(schema.scheduledRaids)
    .set({
      priorities: {
        weights: snapshot.weights,
        minimums: snapshot.minimums,
      },
      presetSlug: snapshot.presetSlug,
    })
    .where(eq(schema.scheduledRaids.id, raid.id));
  // new priorities decide a new line-up at once
  await refreshRoster({
    ...raid,
    priorities: { weights: snapshot.weights, minimums: snapshot.minimums },
  });

  return {
    ok: true,
    by: actor.displayName,
    factors: AVAILABLE_FACTORS.map((factor) => factor.key),
    weights: availableWeights(snapshot.weights),
  };
}

export async function planRaid(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);

  return runRoster(raid);
}
