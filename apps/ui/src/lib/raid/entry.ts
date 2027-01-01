/*
 * Where a visitor is sent, from the session and the page they asked for. Null means stay. Paths are the router's
 * own: inside a community they have no /c/<slug> in front.
 */
import type { ISession } from "@/lib/session/Session.types";

/** The pages a visitor who is not signed in may read. */
const OPEN_PATHS = new Set(["/", "/signin", "/how-it-works"]);

/** One community's own page: the link its people send to someone who might join. */
const COMMUNITY_PAGE = /^\/communities\/[a-z0-9-]{1,60}$/;

/** That page as an address to return to after signing in, with the application open or not. Nothing else passes. */
const COMMUNITY_RETURN = /^\/communities\/[a-z0-9-]{1,60}(?:\?apply=1)?$/;

const RAID_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const RAID_PATH = /^\/raid\/([^/]+)/;

/** The raid an address names. It is typed by anyone, so anything that is not a raid id is no raid. */
export function raidIdOf(value: string | null | undefined): string | null {
  if (value === null || value === undefined || !RAID_ID.test(value)) {
    return null;
  }

  return value.toLowerCase();
}

/** The page to return to after signing in. It is typed by anyone, so only a community's own page is taken. */
export function returnPathOf(value: string | null | undefined): string | null {
  return typeof value === "string" && COMMUNITY_RETURN.test(value)
    ? value
    : null;
}

/** A community's page with the application open. */
export function applyPath(slug: string): string {
  return `/communities/${encodeURIComponent(slug)}?apply=1`;
}

/** The raid of a raid page's own address, /raid/<id>. */
export function raidIdOfPath(path: string): string | null {
  return raidIdOf(RAID_PATH.exec(path)?.[1]);
}

/** A page that keeps the raid the visitor was on their way to, so they reach it after signing in or setting up. */
export function withRaid(path: string, raidId: string | null): string {
  if (raidId === null) {
    return path;
  }

  return `${path}?raid=${encodeURIComponent(raidId)}`;
}

/**
 * Setup, keeping the raid a raid link was for. The raid is part of the path, not the query: the Battle.net
 * sign-in inside setup returns to the path it left and clears the query.
 */
export function setupPath(raidId: string | null): string {
  if (raidId === null) {
    return "/welcome";
  }

  return `/welcome/raid/${encodeURIComponent(raidId)}`;
}

/** Where a kept raid leads: the raid's own address, or the fallback when there is none. */
export function raidOr(raidId: string | null, fallback: string): string {
  if (raidId === null) {
    return fallback;
  }

  return `/raid/${encodeURIComponent(raidId)}`;
}

/**
 * Pages outside any community: the start page, sign-in, invite links, how it works, the list of communities.
 * `raidId` is the raid and `returnTo` the page the sign-in page was asked to return to.
 */
export function outerRedirect(
  session: ISession,
  path: string,
  raidId: string | null = null,
  returnTo: string | null = null
): string | null {
  const open =
    OPEN_PATHS.has(path) ||
    path.startsWith("/join/") ||
    COMMUNITY_PAGE.test(path);

  if (!session.signedIn) {
    // a raid link keeps its raid, so signing in returns to it
    return open ? null : withRaid("/", raidIdOfPath(path));
  }

  if (path === "/signin") {
    return returnTo ?? raidOr(raidId, "/");
  }

  return null;
}

/**
 * Pages inside a community, for a signed-in member: the character comes before everything else, and then the
 * usual raid times, until the player has set them or said they will later. Setup opens on the step that is due.
 */
export function entryRedirect(session: ISession, path: string): string | null {
  if (!session.setupDone || session.timesDue) {
    if (path === "/welcome" || path.startsWith("/welcome/")) {
      return null;
    }

    return setupPath(raidIdOfPath(path));
  }

  return path === "/" ? "/calendar" : null;
}
