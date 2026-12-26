import { type IRaidInfo } from "../data/data.types";
import { requestRow } from "../data/data";
import { holdChanged, holdFreed } from "../messages/holds";
import { bossAnswer, bossAsk } from "../messages/raid-asks";
import { saleBuyer, saleDecided, saleVoteAsk } from "../messages/sales";
import { type Composed, type IComposeContext } from "./compose.types";
import { SKIP_REASON } from "./compose.constants";
import { holdFacts, idOf, numberOf, raidInfoOf, skip } from "./compose.utils";
import { nonEmptyText, textOf } from "../core/text";

/*
 * The loot side of a raid: sales (a vote, its result, the buyer), item holds, and boss requests. The payload
 * was written by the service that made the change; these only put its words into a message.
 */

// The sale's facts, from the payload and the raid it belongs to.
function saleFacts(payload: Record<string, unknown>, info: IRaidInfo) {
  return {
    itemName: textOf(payload.itemName, "an item"),
    price: numberOf(payload.price),
    raidName: info.name,
    raidId: info.raid.id,
  };
}

export async function composeSaleVote({
  row,
  site,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  const saleId = idOf(row.payload.saleId);

  if (saleId === null) {
    return skip(SKIP_REASON.saleGone);
  }

  return {
    message: saleVoteAsk(
      {
        ...saleFacts(row.payload, info),
        saleId,
        proposedBy: textOf(row.payload.proposedBy, "A leader"),
        note: nonEmptyText(row.payload.note),
      },
      site
    ),
  };
}

export async function composeSaleDecided({
  row,
  site,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  return {
    message: saleDecided(
      {
        ...saleFacts(row.payload, info),
        passed: row.payload.passed === true,
        count: textOf(row.payload.count, ""),
        freed: row.payload.freed === true,
      },
      site
    ),
  };
}

export async function composeSaleBuyer({
  row,
  site,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  return {
    message: saleBuyer(
      {
        ...saleFacts(row.payload, info),
        buyer: textOf(row.payload.buyer, "A player"),
        you: row.payload.you === true,
      },
      site
    ),
  };
}

export async function composeItemHeld({
  row,
  site,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  return {
    message: holdFreed(holdFacts(row.payload, info.raid.id, info.name), site),
  };
}

export async function composeItemHoldChanged({
  row,
  site,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  const action = row.payload.action === "removed" ? "removed" : "set";

  return {
    message: holdChanged(
      { ...holdFacts(row.payload, info.raid.id, info.name), action },
      site
    ),
  };
}

export async function composeBossRequestAsk({
  row,
}: IComposeContext): Promise<Composed> {
  const requestId = idOf(row.payload.requestId);
  const loaded = requestId === null ? null : await requestRow(requestId);

  if (!loaded?.raid) {
    return skip(SKIP_REASON.requestGone);
  }

  if (loaded.req.status !== "open") {
    return skip(SKIP_REASON.requestDecided);
  }

  return {
    message: bossAsk({
      requestId: loaded.req.id,
      from: loaded.from,
      bossName: loaded.bossName,
      raidName: loaded.raid.name,
    }),
  };
}

export function composeBossRequestAnswer({ row }: IComposeContext): Composed {
  return {
    message: bossAnswer({
      approved: row.payload.approved === true,
      bossName: textOf(row.payload.bossName, ""),
      raidName: textOf(row.payload.raidName, ""),
      decidedBy: textOf(row.payload.decidedBy, "a leader"),
    }),
  };
}
