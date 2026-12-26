import type { IPreset, IRosterCandidate, Weights } from "@/lib/raid/Raid.types";
import { comparisonPresetId, rankRoster } from "@/lib/raid/priorities";

import type { IconName } from "@/components/ui/Icon/index";

import {
  COPY,
  SHOWN_NAMES
} from "@/features/lead/components/PriorityForm/PriorityForm.constants";

export function presetIconOf(presetId: string): IconName {
  if (presetId === "balanced") {
    return "priorities";
  }

  if (presetId === "casual") {
    return "users";
  }

  if (presetId === "sweaty") {
    return "crown";
  }

  return "star";
}

export function aboutTextOf(about: string): string {
  return about === "" ? COPY.yourOwnPreset : about;
}

/** Up to four names in full, then how many more: "Ada, Bo, Cy, Dee and 3 more". */
export function namesText(list: string[]): string {
  if (list.length === 0) {
    return COPY.nobodyWord;
  }

  const shown = list.slice(0, SHOWN_NAMES).join(", ");

  if (list.length > SHOWN_NAMES) {
    return `${shown}${COPY.moreLead}${String(list.length - SHOWN_NAMES)}${COPY.moreTail}`;
  }

  return shown;
}

export function valueTextOf(weight: number): string {
  if (weight !== 0) {
    return String(weight);
  }

  return COPY.notUsed;
}

export function optionalNumber(raw: string): number | null {
  if (raw === "") {
    return null;
  }

  return Number(raw);
}

export function optionalNumberText(value: number | null): string {
  if (value === null) {
    return "";
  }

  return String(value);
}

/** The preset the weights are compared with: the one picked, or the balanced one when weights are custom. */
export function previewRoster(
  candidates: IRosterCandidate[],
  weights: Weights,
  size: number,
  presets: IPreset[],
  presetId: string | null
) {
  const now = rankRoster(candidates, weights, size);
  const other = presets.find(
    (preset) => preset.id === comparisonPresetId(presetId)
  );

  if (other === undefined) {
    return { ...now, compared: "" };
  }

  const then = rankRoster(candidates, other.weights, size);
  const entering = now.comesIn.filter((name) => !then.comesIn.includes(name));
  const leaving = then.comesIn.filter((name) => !now.comesIn.includes(name));

  if (entering.length > 0) {
    const compared = `${COPY.comparedLead}${other.name}${COPY.comparedTail}${namesText(entering)}${COPY.comparedChangeMid}${namesText(leaving)}.`;

    return { ...now, compared };
  }

  return {
    ...now,
    compared: `${COPY.comparedLead}${other.name}${COPY.comparedTail}${COPY.comparedNoChange}`
  };
}
