/**
 * The link the button copies: the community's invite, and on a raid's page the same invite with the raid attached,
 * so whoever opens it joins and lands on that raid.
 */
export function inviteUrlFor(
  url: string | undefined,
  raidId: string | undefined
): string | undefined {
  if (url === undefined || raidId === undefined) {
    return url;
  }

  const link = new URL(url);

  link.searchParams.set("raid", raidId);

  return link.href;
}
