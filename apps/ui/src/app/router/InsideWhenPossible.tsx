import { Outlet, useLocation } from "react-router-dom";

import { communityPath, lastSlug } from "@/lib/community/community";
import { useSession } from "@/lib/session/Session.queries";

import { Leave } from "@/app/router/Leave";
import { homeCommunity } from "@/app/router/routes.utils";

/**
 * A player who is in a community sees the list of communities as a page of that community, with its menu.
 * Only someone in no community, or not signed in, sees it out here.
 */
export function InsideWhenPossible() {
  const { data: session } = useSession();
  const { pathname, search } = useLocation();

  if (!session) {
    return null;
  }

  const home = homeCommunity(session.communities, lastSlug());

  if (home === undefined) {
    return <Outlet />;
  }

  return <Leave to={communityPath(home.slug, `${pathname}${search}`)} />;
}
