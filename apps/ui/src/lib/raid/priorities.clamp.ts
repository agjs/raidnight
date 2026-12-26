import { MAX_WEIGHT, MIN_WEIGHT } from "@/lib/raid/priorities.constants";

/** Keeps a weight between the least and the most a factor can count for. */
export function clampWeight(value: number): number {
  return Math.max(MIN_WEIGHT, Math.min(MAX_WEIGHT, value));
}
