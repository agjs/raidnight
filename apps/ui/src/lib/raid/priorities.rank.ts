import type {
  FactorKey,
  IRosterCandidate,
  Weights
} from "@/lib/raid/Raid.types";
import { FACTOR_ORDER } from "@/lib/raid/priorities.factors";

/** Ranks the candidates by weighted factors. The first `size` come in; the rest are benched. */
export function rankRoster(
  candidates: IRosterCandidate[],
  weights: Weights,
  size: number
): { comesIn: string[]; benched: string[] } {
  const scored = candidates
    .map((candidate) => ({
      name: candidate.name,
      score: FACTOR_ORDER.reduce(
        (total, factor) =>
          total + factorValue(candidate, factor) * weights[factor],
        0
      )
    }))
    .sort((a, b) => b.score - a.score);

  return {
    comesIn: scored.slice(0, size).map((entry) => entry.name),
    benched: scored.slice(size).map((entry) => entry.name)
  };
}

/** A candidate's value for one factor; a missing value counts as nothing. */
function factorValue(candidate: IRosterCandidate, factor: FactorKey): number {
  const values: Partial<Record<FactorKey, number>> = candidate.factors;

  return values[factor] ?? 0;
}
