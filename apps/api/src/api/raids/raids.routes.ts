import { Elysia } from "elysia";
import { raidPageRoutes } from "./raids-page.routes";
import { raidReserveRoutes } from "./raids-reserves.routes";
import { viewerPlugin } from "../../middleware/viewer";

export { myCharacterOrThrow } from "./raids-character.utils";

export const raidRoutes = new Elysia({ name: "raidRoutes", prefix: "/api" })
  .use(viewerPlugin)
  .use(raidPageRoutes)
  .use(raidReserveRoutes);
