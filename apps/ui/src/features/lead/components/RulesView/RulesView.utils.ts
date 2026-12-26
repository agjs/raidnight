/**
 * A stable key for a node of the document. The tree never reorders, so the node's own content is the key.
 */
export function ruleNodeKey(node: unknown): string {
  return JSON.stringify(node);
}

/**
 * Pairs each node with a key that is unique among its siblings, even when two nodes have the same content.
 */
export function keyedNodes<T>(nodes: readonly T[]): { key: string; node: T }[] {
  const seen = new Map<string, number>();

  return nodes.map((node) => {
    const base = ruleNodeKey(node);

    const count = seen.get(base) ?? 0;

    seen.set(base, count + 1);

    return { key: `${base}#${String(count)}`, node };
  });
}
