import { eq } from "drizzle-orm";
import { decideBossRequest } from "../../api/loot";
import { voteOnSale } from "../../api/sales";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { uuidArg } from "../core/custom-id";
import { inCommunity, requestRow } from "../data/data";
import { bossDecided } from "../messages/raid-asks";
import { saleVoted } from "../messages/sales";
import { notLeader } from "../messages/notes";
import { LEADER_ROLES, OUT_OF_DATE } from "./buttons.constants";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { type ButtonHandler } from "./button.types";
import { update } from "./reply";

/*
 * Buttons on loot: a vote on selling an item, and a leader's answer to a boss request.
 */

// A vote on a sale: yes or no for the player.
export const handleSaleVote: ButtonHandler = async ({
  player,
  first,
  second,
}) => {
  const saleId = uuidArg(first);

  if (saleId === null || (second !== "y" && second !== "n")) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  const [item] = await db()
    .select({ name: schema.items.name })
    .from(schema.itemSales)
    .innerJoin(schema.items, eq(schema.items.id, schema.itemSales.itemId))
    .where(eq(schema.itemSales.id, saleId));

  if (!item) {
    throw ApiErrors.conflict("that sale is gone");
  }

  const yes = second === "y";
  const result = await voteOnSale(saleId, player.id, yes);

  return update(saleVoted(item.name, yes, result.status));
};

// A leader approves or declines a boss request. Anyone else gets the leaders-only reply.
export const handleBossRequest: ButtonHandler = async ({
  player,
  first,
  second,
}) => {
  const requestId = uuidArg(first);

  if (requestId === null || (second !== "y" && second !== "n")) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  const request = await requestRow(requestId);

  if (!request) {
    throw ApiErrors.conflict("that request is gone");
  }

  const role = request.raid
    ? inCommunity(player, request.raid.raid.communityId).role
    : ROLE.member;

  if (!LEADER_ROLES.includes(role)) {
    return update(notLeader());
  }

  const approve = second === "y";
  const decided = await decideBossRequest(requestId, approve, {
    id: player.id,
    displayName: player.displayName,
  });

  return update(
    bossDecided({
      from: request.from,
      bossName: request.bossName,
      raidName: request.raid?.name ?? "the raid",
      approved: decided.status === "approved",
      decidedBy: player.displayName,
    })
  );
};
