/*
 * The web app's addresses for the bot's buttons and links. These must match the routes in
 * apps/ui/src/app/App.tsx (BrowserRouter, no hash): /raid/:id, /raid/:id/loot, /me.
 */
export const siteLinks = {
  raid: (site: string, raidId: string) => `${site}/raid/${raidId}`,
  loot: (site: string, raidId: string) => `${site}/raid/${raidId}/loot`,
  yourPage: (site: string) => `${site}/me`,
} as const;
