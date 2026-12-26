// Sort helper: the first comparison that tells two items apart decides, like a chain of tie-breakers.
export function firstDifference(...differences: number[]): number {
  return differences.find((difference) => difference !== 0) ?? 0;
}
