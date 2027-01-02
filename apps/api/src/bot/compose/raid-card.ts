import { SETTLE_HOURS } from "../../api/lead";
import {
  gearCheckFor,
  otherTeamOf,
  removalOf,
  teamLetterOf,
  type ICharacterRow,
  type RaidRow,
} from "../../api/raids";
import {
  gearNeedLine,
  gearRefusalText,
  gearStandingRows,
} from "../../lib/gear/gear-bar";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { heldLinesFor, planFor, standingFor } from "../data/data";
import { type IPlayer, type IRaidInfo } from "../data/data.types";
import {
  raidAnnounced,
  raidDeclined,
  raidOtherTeam,
  raidGearNeeded,
  raidRemoved,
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
  // a removal kept the player's soft reserves or holds: said in the notice that tells them
  kept?: boolean;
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
  const { standing, tentative } = await standingFor(raid, character);
  const removal = await removalOf(raid.id, character.userId);
  const base = {
    raidId: raid.id,
    name: info.name,
    startsAt: raid.startsAt.getTime(),
    site,
    community: info.community,
    raidKey: raid.raidKey,
    timeZone: player.timeZone,
    now: nowMs,
    progress: info.progress,
  };

  // out by a leader's decision: the card says so and offers no answer, whatever the player pressed before
  if (removal !== null) {
    return raidRemoved({
      ...base,
      by: removal.by,
      reason: removal.reason,
      kept: options.kept ?? false,
    });
  }

  if (standing === "out") {
    return raidDeclined({
      ...base,
      lateCancel: options.lateCancel,
      undoMinutes: options.undoMinutes,
    });
  }

  // in the other team of this raid: this card points there, and asks nothing
  const team = standing === "in" ? null : await teamElsewhere(raid, character);

  if (team !== null) {
    return raidOtherTeam({ ...base, team });
  }

  if (standing !== "in") {
    const gear = await gearCheckFor(raid, character);

    // the raid's gear bar stands in the way: the card says what it asks for instead of asking for an answer
    if (gear.blocked && gear.bar !== null) {
      return raidGearNeeded({
        ...base,
        needs: gearNeedLine(gear.bar),
        why: gearRefusalText({
          name: character.firstName,
          bar: gear.bar,
          gear: gear.gear,
        }),
        rows: gearStandingRows({ bar: gear.bar, gear: gear.gear }),
      });
    }

    return raidAnnounced({
      ...base,
      needs: gear.bar === null ? undefined : gearNeedLine(gear.bar),
      status: raid.status === "confirmed" ? "confirmed" : "proposed",
      standing,
      held: await heldLinesFor(raid.id),
    });
  }

  if (!raid.settledAt) {
    return raidSigned({
      ...base,
      tentative,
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

// The team the player is in when it is not this one. Null when they are in neither, or the raid was never split.
async function teamElsewhere(
  raid: RaidRow,
  character: ICharacterRow
): Promise<{ letter: string; raidId: string } | null> {
  const other = await otherTeamOf(raid);

  if (other === null) {
    return null;
  }

  const { standing } = await standingFor(other, character);
  const letter = await teamLetterOf(other);

  return standing === "in" && letter !== null
    ? { letter, raidId: other.id }
    : null;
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
