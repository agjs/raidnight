/** Inside a community the router is rooted at that community's address; outside, at the top of the site. */
export function routerBasename(slug: string | null): string | undefined {
  if (slug !== null && slug !== "") {
    return `/c/${encodeURIComponent(slug)}`;
  }

  return undefined;
}
