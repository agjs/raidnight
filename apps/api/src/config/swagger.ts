import { swagger } from "@elysiajs/swagger";

/*
 * The API reference, as BoringStack serves it: the UI at /swagger and the OpenAPI document at /swagger/json.
 * Like BoringStack, it is off in production. Every feature tag used by a route is listed here.
 */
export const swaggerConfig = swagger({
  documentation: {
    info: {
      title: "Raid Night API",
      version: "0.1.0",
      description:
        "The Raid Night server: raids, rosters, line-ups, loot and the Discord bot's data.",
    },
    tags: [
      { name: "Addon", description: "The game addon's raid reports" },
      { name: "Admin", description: "Platform admin operations" },
      {
        name: "Auth",
        description: "Sign-in, sign-out and the signed-in session",
      },
      { name: "Calendar", description: "Upcoming raids for the calendar" },
      {
        name: "Communities",
        description: "Communities a player can join or create",
      },
      {
        name: "Community admin",
        description: "Community settings and membership, for community admins",
      },
      { name: "Health", description: "Liveness and readiness probes" },
      { name: "Holds", description: "Items held for a player on a raid" },
      {
        name: "Lead",
        description: "Raid leads: planning, rosters, line-ups and settings",
      },
      { name: "Lineup", description: "Leader line-up edits and their undo" },
      { name: "Platform", description: "Platform owner review of communities" },
      {
        name: "Profile",
        description: "A player's own profile, characters and availability",
      },
      { name: "Raids", description: "Raid pages and standing" },
      { name: "Sales", description: "Item sales between players" },
      {
        name: "Warcraft Logs",
        description: "Linking a Warcraft Logs report to a raid",
      },
      { name: "Web", description: "Data the web app reads for its pages" },
    ],
  },
});
