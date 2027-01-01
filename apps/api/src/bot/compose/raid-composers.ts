import { canFill, missingIn, shortageFor, shortNotice } from "../../api/lead";
import { gearCheckFor, removalOf } from "../../api/raids";
import { gearNeedLine } from "../../lib/gear/gear-bar";
import { missingWords } from "../../lib/shortage/shortage";
import { siteLinks } from "../core/links";
import { sameLocalDay } from "../core/time";
import {
  heldLinesFor,
  isAttendanceKnown,
  planFor,
  reservesFor,
  standingFor,
  offerRow,
} from "../data/data";
import { link, msg } from "../messages/shared";
import { raidAnnounced } from "../messages/raids";
import {
  attendanceAsk,
  reservesFinal,
  reservesInvite,
} from "../messages/raid-asks";
import { raidReminder, spotOffer, replacementOffer } from "../messages/spots";
import { type Composed, type IComposeContext } from "./compose.types";
import { raidCard } from "./raid-card";
import { idOf, raidInfoOf, skip } from "./compose.utils";
import { SKIP_REASON } from "./compose.constants";

/*
 * The raid's own messages: the announcement, reminders, the attendance and reserves asks, a settled line-up
 * that is short, and spot offers. Every composer checks the raid is still true before it speaks.
 */

// The raid is proposed or confirmed: the card for an invite, or the confirmed one for a player who is signed up.
export async function composeAnnouncement({
  row,
  player,
  character,
  site,
  nowMs,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  if (!character) {
    return skip(SKIP_REASON.noCharacter);
  }

  // queued before the raid was cancelled or ended (a night's messages wait for the morning), so stale now
  if (info.raid.status !== "proposed" && info.raid.status !== "confirmed") {
    return skip(SKIP_REASON.raidOver);
  }

  // a player a leader took out of the raid is not asked again: their card says where they stand
  if ((await removalOf(info.raid.id, player.id)) !== null) {
    return {
      message: await raidCard(info, player, character, site, nowMs),
    };
  }

  const { standing } = await standingFor(info.raid, character);
  const gear = await gearCheckFor(info.raid, character);

  /*
   * A player who already said yes (a night's messages wait for the morning) gets the card every signed-up player
   * has, not an invitation. So does one the raid's gear bar stands in the way of: it says what the bar asks for.
   */
  if (standing === "in" || gear.blocked) {
    return {
      message: await raidCard(info, player, character, site, nowMs),
    };
  }

  const confirmed = row.kind === "raid-confirmed";

  return {
    message: raidAnnounced({
      raidId: info.raid.id,
      name: info.name,
      startsAt: info.raid.startsAt.getTime(),
      status: confirmed ? "confirmed" : "proposed",
      standing,
      site,
      held: await heldLinesFor(info.raid.id),
      community: info.community,
      progress: info.progress,
      raidKey: info.raid.raidKey,
      needs: gear.bar === null ? undefined : gearNeedLine(gear.bar),
      timeZone: player.timeZone,
      now: nowMs,
    }),
  };
}

/*
 * The leaders ask for the players a raid misses. What is missing is read again now: a place may have filled, or the
 * player answered, while the message waited for the morning, and then there is nothing to ask.
 */
export async function composeCall(context: IComposeContext): Promise<Composed> {
  const { row, player, character, site, nowMs } = context;
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  if (!character) {
    return skip(SKIP_REASON.noCharacter);
  }

  const missing = await missingIn(info.raid, nowMs);

  if (!canFill(character, missing)) {
    return skip(SKIP_REASON.notShort);
  }

  const { standing } = await standingFor(info.raid, character);
  const removal = await removalOf(info.raid.id, player.id);

  if (standing === "in" || standing === "out" || removal !== null) {
    return skip(SKIP_REASON.answered);
  }

  const gear = await gearCheckFor(info.raid, character);

  // the bar was raised since: the card says what it asks for
  if (gear.blocked) {
    return { message: await raidCard(info, player, character, site, nowMs) };
  }

  return {
    message: raidAnnounced({
      raidId: info.raid.id,
      name: info.name,
      startsAt: info.raid.startsAt.getTime(),
      status: "confirmed",
      standing,
      site,
      community: info.community,
      progress: info.progress,
      missing: missingWords(missing),
      raidKey: info.raid.raidKey,
      needs: gear.bar === null ? undefined : gearNeedLine(gear.bar),
      timeZone: player.timeZone,
      now: nowMs,
    }),
  };
}

export async function composeReminder({
  row,
  character,
  player,
  site,
  nowMs,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  if (!character) {
    return skip(SKIP_REASON.noCharacter);
  }

  if (info.raid.status !== "confirmed") {
    return skip(SKIP_REASON.raidOver);
  }

  if (info.raid.startsAt.getTime() <= nowMs) {
    return skip(SKIP_REASON.raidStarted);
  }

  const plan = await planFor(info.raid.id, character);
  const reserves = await reservesFor(info.raid, character.id, nowMs);

  return {
    message: raidReminder({
      hours: row.kind === "reminder-24h" ? 24 : 1,
      raidId: info.raid.id,
      name: info.name,
      startsAt: info.raid.startsAt.getTime(),
      site,
      plan,
      reserves: reserves.locked
        ? null
        : { picked: reserves.picks.length, limit: reserves.limit },
      timeZone: player.timeZone,
      today: sameLocalDay(player.timeZone, nowMs, info.raid.startsAt.getTime()),
    }),
  };
}

// A player whose attendance a leader, the addon or a log already recorded is not asked.
export async function composeAttendance({
  row,
  character,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  if (character && (await isAttendanceKnown(info.raid.id, character.id))) {
    return skip(SKIP_REASON.attendanceKnown);
  }

  return {
    message: attendanceAsk({
      raidId: info.raid.id,
      name: info.name,
      startsAt: info.raid.startsAt.getTime(),
    }),
  };
}

export async function composeReservesInvite({
  row,
  site,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  return {
    message: reservesInvite({
      raidId: info.raid.id,
      name: info.name,
      limit: info.raid.reserveLimit,
      site,
    }),
  };
}

export async function composeReservesFinal({
  row,
  character,
  site,
  nowMs,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  if (!character) {
    return skip(SKIP_REASON.noCharacter);
  }

  // the lock is news while the raid is on; told later it is about a night that is over
  if (info.raid.status !== "confirmed") {
    return skip(SKIP_REASON.raidOver);
  }

  const reserves = await reservesFor(info.raid, character.id, nowMs);

  return {
    message: reservesFinal({
      raidId: info.raid.id,
      name: info.name,
      picks: reserves.picks,
      site,
      held: await heldLinesFor(info.raid.id),
    }),
  };
}

/*
 * A line-up that settled critically short, told to a leader. The words are written from the line-up as it stands,
 * so a notice held back (overnight, say) is not sent once the places have filled.
 */
export async function composeShortLineup({
  row,
  site,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  if (info.raid.status !== "confirmed") {
    return skip(SKIP_REASON.raidOver);
  }

  const shortage = await shortageFor(info.raid);

  if (shortage.level !== "critical") {
    return skip(SKIP_REASON.notShort);
  }

  return {
    message: msg(shortNotice(info.name, shortage.summary), [
      link(siteLinks.raid(site, info.raid.id), "Open the raid"),
    ]),
  };
}

export async function composeSpotOffer({
  row,
  character,
  player,
  site,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  if (!character) {
    return skip(SKIP_REASON.noCharacter);
  }

  if (info.raid.status !== "proposed" && info.raid.status !== "confirmed") {
    return skip(SKIP_REASON.raidOver);
  }

  const plan = await planFor(info.raid.id, character);

  if (!plan) {
    return skip(SKIP_REASON.notOnRoster);
  }

  return {
    message: spotOffer({
      raidId: info.raid.id,
      name: info.name,
      startsAt: info.raid.startsAt.getTime(),
      site,
      plan,
      held: await heldLinesFor(info.raid.id),
      raidKey: info.raid.raidKey,
      timeZone: player.timeZone,
    }),
  };
}

export async function composeReplacementOffer({
  player,
  row,
}: IComposeContext): Promise<Composed> {
  const offerId = idOf(row.payload.offerId);
  const loaded = offerId === null ? null : await offerRow(offerId);

  if (!loaded?.raid) {
    return skip(SKIP_REASON.offerGone);
  }

  if (loaded.offer.status !== "open") {
    return skip(`the offer is ${loaded.offer.status}`);
  }

  return {
    message: replacementOffer({
      offerId: loaded.offer.id,
      name: loaded.raid.name,
      startsAt: loaded.raid.raid.startsAt.getTime(),
      expiresAt: loaded.offer.expiresAt.getTime(),
      role: loaded.offer.role,
      raidKey: loaded.raid.raid.raidKey,
      timeZone: player.timeZone,
    }),
  };
}
