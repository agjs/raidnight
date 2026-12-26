import { Navigate, Outlet, useLocation } from "react-router-dom";

import { outerRedirect } from "@/lib/raid/entry";
import { useSession } from "@/lib/session/Session.queries";

import { isRedirectTarget } from "@/app/router/routes.utils";

/** Outside any community: pages that belong to a community are sent to one. */
export function OuterGuard() {
  const { data: session } = useSession();
  const { pathname } = useLocation();

  if (!session) {
    return null;
  }

  const target = outerRedirect(session, pathname);

  if (isRedirectTarget(target)) {
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}
