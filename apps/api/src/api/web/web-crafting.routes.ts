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
import {
  CartSchema,
  OrderParamsSchema,
  OrderDecisionSchema,
  OrderSavedSchema,
  OrdersSchema,
} from "./web-craft-orders.schemas";
import { ordersOf, placeOrders, decideOrder } from "./web-craft-orders.service";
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
  .get(
    "/crafting/orders",
    ({ viewer }) => ordersOf(requireRole(viewer, ROLE.member)),
    {
      response: { 200: OrdersSchema },
      detail: { tags: ["Web"], summary: "My incoming and requested crafts" },
    }
  )
  .post(
    "/crafting/orders",
    ({ viewer, body }) => placeOrders(requireRole(viewer, ROLE.member), body),
    {
      body: CartSchema,
      response: { 200: OrderSavedSchema },
      detail: { tags: ["Web"], summary: "Place a cart of crafting orders" },
    }
  )
  .put(
    "/crafting/orders/:id",
    ({ viewer, params, body }) =>
      decideOrder(requireRole(viewer, ROLE.member), params.id, body.status),
    {
      params: OrderParamsSchema,
      body: OrderDecisionSchema,
      response: { 200: OrderSavedSchema },
      detail: { tags: ["Web"], summary: "Accept, decline or complete a craft" },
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
