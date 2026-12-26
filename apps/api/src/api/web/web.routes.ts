import { Elysia } from "elysia";
import { webCatalogRoutes } from "./web-catalog.routes";
import { webCraftingRoutes } from "./web-crafting.routes";
import { webLeadRoutes } from "./web-lead.routes";
import { webRaidsRoutes } from "./web-raids.routes";

/*
 * The web app's read and write endpoints under /api. The concern plugins carry no prefix: a prefix on a
 * plugin is applied again when it is merged into this one.
 */
export const webRoutes = new Elysia({ name: "webRoutes", prefix: "/api" })
  .use(webCatalogRoutes)
  .use(webCraftingRoutes)
  .use(webRaidsRoutes)
  .use(webLeadRoutes);
