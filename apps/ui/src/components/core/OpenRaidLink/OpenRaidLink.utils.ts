/**
 * Where a raid opens: its loot tab while reserves are still open, otherwise its line-up.
 */
export function raidTargetPath(raidId: string, hasLoot: boolean): string {
  if (hasLoot) {
    return `/raid/${encodeURIComponent(raidId)}/loot`;
  }

  return `/raid/${encodeURIComponent(raidId)}`;
}
