import type { IPreset, Weights } from "@/lib/raid/Raid.types";
import { FACTOR_ORDER } from "@/lib/raid/priorities.factors";

/** The preset a set of weights matches exactly, or null when they are custom. */
export function presetMatching(
  weights: Weights,
  presets: IPreset[]
): string | null {
  const match = presets.find((preset) =>
    FACTOR_ORDER.every((factor) => preset.weights[factor] === weights[factor])
  );

  return match?.id ?? null;
}

/** The preset the roster preview compares against: Casual for Balanced, Balanced for anything else. */
export function comparisonPresetId(presetId: string | null): string {
  return presetId === "balanced" ? "casual" : "balanced";
}
