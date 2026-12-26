/** The profession whose icon stands in: the item's own craft, else the group's profession. */
export function fallbackNameOf(
  craft: string | null | undefined,
  stand: string | undefined
): string | null {
  const by = craft ?? stand;

  if (by === undefined || by === "") {
    return null;
  }

  return by;
}

export function emptyStyleOf(size: number): { width: number; height: number } {
  return { width: size, height: size };
}
