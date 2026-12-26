import { requireAt } from "../collections/require";
import { firstDifference } from "./roster-order.utils";

interface IScored {
  id: string;
  score: number;
}

// Splits `total` sit-outs across players. Lower scores get up to twice the share of the highest.
export function sitQuotas(
  ordered: readonly IScored[],
  total: number
): Map<string, number> {
  if (ordered.length === 0 || total <= 0) {
    return new Map(ordered.map((player) => [player.id, 0] as const));
  }

  const shares = sharesOf(ordered, total);

  return new Map(
    ordered.map((player, index) => [player.id, shares[index] ?? 0] as const)
  );
}

/*
 * ordered is lowest score first. Weight falls from 2 (lowest) to 1 (highest) by score rank,
 * so players with equal scores get equal shares.
 */
function sharesOf(ordered: readonly IScored[], total: number): number[] {
  const weights = scoreWeights(ordered);
  const weightSum = weights.reduce((first, second) => first + second, 0);
  const exact = weights.map((weight) => (total * weight) / weightSum);
  const shares = exact.map((share) => Math.floor(share));
  const left = total - shares.reduce((first, second) => first + second, 0);

  for (const index of leftoverOrder(exact, shares).slice(
    0,
    Math.max(0, left)
  )) {
    shares[index] = (shares[index] ?? 0) + 1;
  }

  return shares;
}

function scoreWeights(ordered: readonly IScored[]): number[] {
  const count = ordered.length;

  return ordered.map((player) => {
    if (count === 1) {
      return 1;
    }

    const rank = ordered.findIndex((other) => other.score === player.score);

    return 2 - rank / (count - 1);
  });
}

// Largest fractional part first, then by position, so the leftover sit-outs go deterministically.
function leftoverOrder(exact: number[], shares: number[]): number[] {
  const extra = (index: number): number =>
    requireAt(exact, index, "a score") -
    requireAt(shares, index, "a base score");

  return exact
    .map((_, index) => index)
    .sort((first, second) =>
      firstDifference(extra(second) - extra(first), first - second)
    );
}
