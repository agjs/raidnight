/*
 * Where a visitor is sent, from the session and the page they asked for. Null means stay. Paths are the router's
 * own: inside a community they have no /c/<slug> in front.
 */
import type { ISession } from "@/lib/session/Session.types";

/** Pages outside any community: the start page, sign-in, invite links, the list of communities. */
export function outerRedirect(session: ISession, path: string): string | null {
  const open = path === "/" || path === "/signin" || path.startsWith("/join/");

  if (!session.signedIn) {
    return open ? null : "/";
  }

  if (path === "/signin") {
    return "/";
  }

  return null;
}

/** Pages inside a community, for a signed-in member: the character comes before everything else. */
export function entryRedirect(session: ISession, path: string): string | null {
  if (!session.setupDone) {
    return path === "/welcome" ? null : "/welcome";
  }

  return path === "/" ? "/calendar" : null;
}
