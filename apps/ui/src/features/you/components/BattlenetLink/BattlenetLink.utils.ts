/** Back to Battle.net's sign-in, which returns to this page. */
export function battlenetLoginHref(pathname: string): string {
  return `/api/auth/battlenet/login?back=${encodeURIComponent(pathname)}`;
}
