import { Navigate, Outlet, useLocation } from "react-router-dom";

import { entryRedirect, raidIdOfPath, withRaid } from "@/lib/raid/entry";
import { useSession } from "@/lib/session/Session.queries";

import { BareShell } from "@/components/core/BareShell/BareShell";

import { RaidInvitation } from "@/features/auth/components/Join/index";

import { Leave } from "@/app/router/Leave";
import { isRedirectTarget } from "@/app/router/routes.utils";

/**
 * Inside a community: signed-out visitors go to the start page (keeping the raid they opened), people who are not
 * members see the community's public page, or the invitation when they opened the link of one of its raids, and a
 * member without a character makes one first.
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
    const raidId = raidIdOfPath(pathname);

    // a raid's own link invites to its community while the raid is open; the invitation decides, and leaves if not
    if (raidId !== null) {
      return (
        <BareShell>
          <RaidInvitation raidId={raidId} slug={slug} />
        </BareShell>
      );
    }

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
