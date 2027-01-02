/*
 * The web app's addresses for the bot's buttons and links. These must match the routes in
 * apps/ui/src/app/routes.tsx, including the community prefix for Crafting.
 */
export const siteLinks = {
  raid: (site: string, raidId: string) => `${site}/raid/${raidId}`,
  loot: (site: string, raidId: string) => `${site}/raid/${raidId}/loot`,
  crafting: (site: string, slug: string) =>
    `${site}/c/${encodeURIComponent(slug)}/lead/crafting`,
  yourPage: (site: string) => `${site}/me`,
} as const;
