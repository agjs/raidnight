/**
 * Which community a page is in. A community's pages live under /c/<slug>/...; everything else (the
 * start page, sign-in, the list of communities) is outside any community.
 */
const IN_COMMUNITY = /^\/c\/([a-z0-9-]+)(?:\/|$)/;

export function slugOfPath(pathname: string): string | null {
  return IN_COMMUNITY.exec(pathname)?.[1] ?? null;
}

/** The community of the page that is open now, or null. */
export function currentSlug(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return slugOfPath(window.location.pathname);
}

const ORIGIN = "https://community.invalid";

/** The address of a page inside a community. `path` starts with "/" and may carry a query string. */
export function communityPath(slug: string, path = "/calendar"): string {
  const base = `/c/${encodeURIComponent(slug)}`;

  if (path === "") {
    return base;
  }

  const url = new URL(path.replace(/^\//, ""), `${ORIGIN}${base}/`);

  return url.href.slice(ORIGIN.length);
}
