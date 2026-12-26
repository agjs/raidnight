/**
 * Leaves the current router: the community's pages and the pages outside it are separate page loads.
 */
export function go(path: string): void {
  window.location.assign(path);
}
