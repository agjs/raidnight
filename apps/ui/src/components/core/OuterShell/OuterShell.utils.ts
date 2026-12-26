import type { ISession } from "@/lib/session/Session.types";

import type { IHomeCommunity } from "@/components/core/AppShell/AppShell.types";

import { homeCommunity } from "@/app/router/routes.utils";

/** The home of the outer pages: the community last opened, else the player's first one; null with none. */
export function homeOfCommunities(
  communities: ISession["communities"],
  lastSlug: string | null
): IHomeCommunity | null {
  const mine = homeCommunity(communities, lastSlug);

  if (mine === undefined) {
    return null;
  }

  return {
    slug: mine.slug,
    name: mine.name,
    crest: mine.crest,
    leads: mine.role === "leader" || mine.role === "admin",
    admin: mine.role === "admin"
  };
}
