import { Navigate, useLocation } from "react-router-dom";

import { communityPath } from "@/lib/community/community";
import { useSession } from "@/lib/session/Session.queries";

import { Leave } from "@/app/router/Leave";
import { soleCommunity } from "@/app/router/routes.utils";

/** The rest of the pre-community addresses go to the player's community when there is exactly one. */
export function OldLink() {
  const { data: session } = useSession();
  const { pathname, search } = useLocation();

  if (!session) {
    return null;
  }

  const only = soleCommunity(session.communities);

  if (only === undefined) {
    return <Navigate to='/communities' replace />;
  }

  return <Leave to={communityPath(only.slug, pathname + search)} />;
}
