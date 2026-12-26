import { Elysia } from "elysia";
import {
  CraftingGuideQuerySchema,
  CraftingGuideResponseSchema,
  CraftsQuerySchema,
  CraftsResponseSchema,
  SuppliesResponseSchema,
} from "./web-crafting.schemas";
import { craftingGuideOf } from "./web-crafting-guide.service";
import { craftsSearchOf, supplyBoardOf } from "./web-crafting.service";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const webCraftingRoutes = new Elysia({ name: "webCraftingRoutes" })
  .use(viewerPlugin)
  .get(
    "/supplies",
    ({ viewer }) => supplyBoardOf(requireRole(viewer, ROLE.member)),
    {
      response: { 200: SuppliesResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "What the community can make for each kind of raid supply",
      },
    }
  )
  /*
   * What one spec is usually told to bring, and who here makes each of those things. Without a spec it is the
   * viewer's own. Items nobody crafts (a quest reward, a vendor) are sent with where they come from.
   */
  .get(
    "/crafting/guide",
    ({ viewer, query }) =>
      craftingGuideOf(requireRole(viewer, ROLE.member), query.spec),
    {
      query: CraftingGuideQuerySchema,
      response: { 200: CraftingGuideResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "The consumables guide for one spec, with who makes each item",
      },
    }
  )
  // Who in the community can craft something: recipes whose name contains the words, each with its makers.
  .get(
    "/crafts",
    ({ viewer, query }) =>
      craftsSearchOf(requireRole(viewer, ROLE.member), query.q),
    {
      query: CraftsQuerySchema,
      response: { 200: CraftsResponseSchema },
      detail: {
        tags: ["Web"],
        summary: "Who in the community can craft a recipe",
      },
    }
  );
