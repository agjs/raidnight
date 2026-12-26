import { SETTLE_HOURS } from "../../api/lead";
import { type ICharacterRow } from "../../api/raids";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { heldLinesFor, planFor, standingFor } from "../data/data";
import { type IPlayer, type IRaidInfo } from "../data/data.types";
import {
  raidAnnounced,
  raidDeclined,
  raidSigned,
  raidStandby,
} from "../messages/raids";
import { spotOffer } from "../messages/spots";
import { ROLE_WORD } from "./compose.constants";
import { reservesUnlocked } from "./compose.utils";

const HOUR_MS = 3_600_000;

interface ICardOptions {
  lateCancel?: boolean;
  undoMinutes?: number;
}

/**
 * The card a player has for a raid, as things stand now: asked, signed up, a place, standby, or declined.
 * Every raid message about the player's own standing is this one card.
 */
export async function raidCard(
  info: IRaidInfo,
  player: IPlayer,
  character: ICharacterRow,
  site: string,
  nowMs: number,
  options: ICardOptions = {}
): Promise<IOutMessage> {
  const { raid } = info;
  const { standing } = await standingFor(raid, character);
  const base = {
    raidId: raid.id,
    name: info.name,
    startsAt: raid.startsAt.getTime(),
    site,
    community: info.community,
    raidKey: raid.raidKey,
    timeZone: player.timeZone,
    now: nowMs,
  };

  if (standing === "out") {
    return raidDeclined({
      ...base,
      lateCancel: options.lateCancel,
      undoMinutes: options.undoMinutes,
    });
  }

  if (standing !== "in") {
    return raidAnnounced({
      ...base,
      status: raid.status === "confirmed" ? "confirmed" : "proposed",
      standing,
      held: await heldLinesFor(raid.id),
    });
  }

  if (!raid.settledAt) {
    return raidSigned({
      ...base,
      settlesAt: settlesAtOf(info, nowMs),
      reserves: isReservesOpen(info, nowMs) ? raid.reserveLimit : undefined,
    });
  }

  const plan = await planFor(raid.id, character);

  if (plan && plan.play.length > 0) {
    return spotOffer({
      raidId: raid.id,
      name: info.name,
      startsAt: raid.startsAt.getTime(),
      site,
      plan,
      held: await heldLinesFor(raid.id),
      raidKey: raid.raidKey,
      timeZone: player.timeZone,
    });
  }

  return raidStandby({
    ...base,
    role: ROLE_WORD[character.mainRole] ?? character.mainRole,
  });
}

// When a confirmed raid's places settle (a day before it starts), if that is still ahead; null otherwise.
function settlesAtOf(info: IRaidInfo, nowMs: number): number | null {
  if (info.raid.status !== "confirmed") {
    return null;
  }

  const settlesAt = info.raid.startsAt.getTime() - SETTLE_HOURS * HOUR_MS;

  return settlesAt > nowMs ? settlesAt : null;
}

// Reserves are open while the raid is confirmed and the lock has not come on.
function isReservesOpen(info: IRaidInfo, nowMs: number): boolean {
  return info.raid.status === "confirmed" && reservesUnlocked(info.raid, nowMs);
}
