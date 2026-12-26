import { Navigate } from "react-router-dom";

import { communityPath, lastSlug } from "@/lib/community/community";
import { useSession } from "@/lib/session/Session.queries";

import { Landing } from "@/features/landing/components/Landing/index";

import { Leave } from "@/app/router/Leave";
import { homeCommunity } from "@/app/router/routes.utils";

/**
 * The start page: the landing page for a visitor; a signed-in player goes to their community, or to the list
 * when they are in none or in several.
 */
export function Start() {
  const { data: session } = useSession();

  if (!session) {
    return null;
  }

  if (!session.signedIn) {
    return <Landing />;
  }

  // into the community they were last in; with none, the list of communities
  const home = homeCommunity(session.communities, lastSlug());

  if (home === undefined) {
    return <Navigate to='/communities' replace />;
  }

  return <Leave to={communityPath(home.slug)} />;
}
