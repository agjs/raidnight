import { Navigate, Outlet, useLocation } from "react-router-dom";

import { entryRedirect, raidIdOfPath, withRaid } from "@/lib/raid/entry";
import { useSession } from "@/lib/session/Session.queries";

import { Leave } from "@/app/router/Leave";
import { isRedirectTarget } from "@/app/router/routes.utils";

/**
 * Inside a community: signed-out visitors go to the start page (keeping the raid they opened), people who are not members see the community's
 * public page, and a member without a character makes one first.
 */
export function CommunityGuard({ slug }: { slug: string }) {
  const { data: session } = useSession();
  const { pathname } = useLocation();

  if (!session) {
    return null;
  }

  if (!session.signedIn) {
    // a raid link keeps its raid, so signing in returns to it
    return <Leave to={withRaid("/", raidIdOfPath(pathname))} />;
  }

  if (!session.community) {
    return <Leave to={`/communities/${encodeURIComponent(slug)}`} />;
  }

  // the list of communities needs no character
  if (pathname.startsWith("/communities")) {
    return <Outlet />;
  }

  const target = entryRedirect(session, pathname);

  if (isRedirectTarget(target)) {
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}
