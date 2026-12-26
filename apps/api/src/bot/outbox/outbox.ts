import { expireOffers } from "../../api/loot";
import { raidInfo } from "../data/data";
import { offerClosed } from "../messages/spots";
import { claimOutboxRows } from "../../clients/postgres/claims";
import { LEASE_MS } from "./outbox.constants";
import { deliver } from "./outbox.deliver";
import { type IDeliveryDeps } from "./outbox.types";

// Closes offers whose time ran out, and edits their message to say so.
export async function closeExpiredOffers(deps: IDeliveryDeps): Promise<number> {
  const closed = await expireOffers(deps.now());

  for (const offer of closed) {
    if (offer.discordChannelId === null || offer.discordMessageId === null) {
      continue;
    }

    const info = await raidInfo(offer.raidId);

    try {
      await deps.transport.edit(
        offer.discordChannelId,
        offer.discordMessageId,
        offerClosed(info?.name ?? "a raid", "no answer in time")
      );
    } catch {
      // the message may have been deleted by the player; the offer is closed either way
    }
  }

  return closed.length;
}

// One pass: close expired offers, then deliver up to `batch` due rows.
export async function runOutboxOnce(
  deps: IDeliveryDeps,
  batch = 20
): Promise<number> {
  await closeExpiredOffers(deps);
  const rows = await claimOutboxRows({
    limit: batch,
    nowMs: deps.now(),
    leaseMs: LEASE_MS,
  });

  for (const row of rows) {
    await deliver(row, deps);
  }

  return rows.length;
}
