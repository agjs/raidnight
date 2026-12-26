import { isText } from "@/lib/format/Text.utils";
import {
  factorValuesFromServer,
  weightsToServer
} from "@/lib/raid/Factor.utils";
import type {
  IMinimums,
  IPreset,
  IRosterCandidate,
  Weights
} from "@/lib/raid/Raid.types";

import type { IRosterCandidatesBody } from "@/features/lead/Lead.types";

const OWN_PRESET_ABOUT = "Your own preset.";

/** A raid takes a preset by name, or else its own weights and minimums. */
export function toPrioritiesBody(
  presetId: string | null,
  weights: Weights,
  minimums: IMinimums
) {
  return isText(presetId)
    ? { presetSlug: presetId }
    : { weights: weightsToServer(weights), minimums };
}

export function toPresetBody(
  name: string,
  weights: Weights,
  minimums: IMinimums
) {
  return {
    name,
    about: OWN_PRESET_ABOUT,
    weights: weightsToServer(weights),
    minimums
  };
}

/** The preset as saved: the server answers with its slug only. */
export function toSavedPreset(
  slug: string,
  name: string,
  weights: Weights,
  minimums: IMinimums
): IPreset {
  return {
    id: slug,
    name,
    about: OWN_PRESET_ABOUT,
    weights,
    minimums,
    builtIn: false
  };
}

/** The counted players with their factor values, under the web's factor names. */
export function toRosterCandidates(
  rows: IRosterCandidatesBody
): IRosterCandidate[] {
  return rows.map((c) => ({
    name: c.name,
    factors: factorValuesFromServer(c.factors)
  }));
}
