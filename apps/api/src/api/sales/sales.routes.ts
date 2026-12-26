import { Elysia } from "elysia";

import {
  OK_RESPONSE,
  PROPOSE_BODY,
  PROPOSE_RESPONSE,
  RAID_PARAMS,
  RAID_SALE_PARAMS,
  SALE_LIST_RESPONSE,
  SALE_PARAMS,
  SALES_ERRORS,
  VOTE_BODY,
  VOTE_RESPONSE,
} from "./sales.schemas";
import { salesOf } from "./sales.service";
import { buySale } from "./sales-buy.service";
import { proposeSale } from "./sales-propose.service";
import { markSold, withdrawSale } from "./sales-leader.service";
import { voteOnSale } from "./sales-votes.service";
import { characterOf, raidById } from "../raids";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { requireRole, viewerPlugin } from "../../middleware/viewer";

export const saleRoutes = new Elysia({ name: "saleRoutes", prefix: "/api" })
  .use(viewerPlugin)
  .get(
    "/raids/:id/sales",
    async ({ viewer, params }) => {
      const member = requireRole(viewer, ROLE.member);

      return salesOf(await raidById(params.id, viewer), member.id);
    },
    {
      params: RAID_PARAMS,
      response: { 200: SALE_LIST_RESPONSE, ...SALES_ERRORS },
      detail: { tags: ["Sales"] },
    }
  )
  .post(
    "/sales/:saleId/vote",
    async ({ viewer, params, body }) => {
      const member = requireRole(viewer, ROLE.member);

      return voteOnSale(params.saleId, member.id, body.yes);
    },
    {
      params: SALE_PARAMS,
      body: VOTE_BODY,
      response: { 200: VOTE_RESPONSE, ...SALES_ERRORS },
      detail: { tags: ["Sales"] },
    }
  )
  .post(
    "/sales/:saleId/buy",
    async ({ viewer, params }) => {
      const member = requireRole(viewer, ROLE.member);
      const { char } = await characterOf(member);

      return buySale(params.saleId, {
        userId: member.id,
        characterId: char.id,
        name: char.firstName,
      });
    },
    {
      params: SALE_PARAMS,
      response: { 200: OK_RESPONSE, ...SALES_ERRORS },
      detail: { tags: ["Sales"] },
    }
  )
  .post(
    "/lead/raids/:id/sales",
    async ({ viewer, params, body }) => {
      const leader = requireRole(viewer, ROLE.leader);

      return proposeSale(
        await raidById(params.id, viewer),
        { id: leader.id, name: leader.displayName },
        body
      );
    },
    {
      params: RAID_PARAMS,
      body: PROPOSE_BODY,
      response: { 200: PROPOSE_RESPONSE, ...SALES_ERRORS },
      detail: { tags: ["Sales"] },
    }
  )
  .delete(
    "/lead/raids/:id/sales/:saleId",
    async ({ viewer, params }) => {
      const leader = requireRole(viewer, ROLE.leader);

      return withdrawSale(
        await raidById(params.id, viewer),
        { id: leader.id, name: leader.displayName },
        params.saleId,
        "sale"
      );
    },
    {
      params: RAID_SALE_PARAMS,
      response: { 200: OK_RESPONSE, ...SALES_ERRORS },
      detail: { tags: ["Sales"] },
    }
  )
  .delete(
    "/lead/raids/:id/sales/:saleId/buyer",
    async ({ viewer, params }) => {
      const leader = requireRole(viewer, ROLE.leader);

      return withdrawSale(
        await raidById(params.id, viewer),
        { id: leader.id, name: leader.displayName },
        params.saleId,
        "buyer"
      );
    },
    {
      params: RAID_SALE_PARAMS,
      response: { 200: OK_RESPONSE, ...SALES_ERRORS },
      detail: { tags: ["Sales"] },
    }
  )
  .post(
    "/lead/raids/:id/sales/:saleId/sold",
    async ({ viewer, params }) => {
      requireRole(viewer, ROLE.leader);

      return markSold(await raidById(params.id, viewer), params.saleId);
    },
    {
      params: RAID_SALE_PARAMS,
      response: { 200: OK_RESPONSE, ...SALES_ERRORS },
      detail: { tags: ["Sales"] },
    }
  );
