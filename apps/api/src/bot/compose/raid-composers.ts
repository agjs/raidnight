import { siteLinks } from "../core/links";
import { cid } from "../core/custom-id";
import {
  heldLinesFor,
  planFor,
  reservesFor,
  standingFor,
  offerRow,
} from "../data/data";
import { act, link, msg } from "../messages/shared";
import { raidAnnounced } from "../messages/raids";
import {
  attendanceAsk,
  reservesFinal,
  reservesInvite,
} from "../messages/raid-asks";
import { raidReminder, spotOffer, replacementOffer } from "../messages/spots";
import { type Composed, type IComposeContext } from "./compose.types";
import { idOf, raidInfoOf, reservesUnlocked, skip } from "./compose.utils";
import { isPresent } from "../core/text";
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

  const { standing, counted } = await standingFor(info.raid, character);
  const confirmed = row.kind === "raid-confirmed";
  // reserves are open for players who are signed up: said in the same message
  const open = confirmed && counted && reservesUnlocked(info.raid, nowMs);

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
      raidKey: info.raid.raidKey,
      reserves: open ? info.raid.reserveLimit : undefined,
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
    }),
  };
}

export async function composeAttendance({
  row,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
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

// A line-up that settled critically short, put to a leader: go ahead from here, or open the raid to call it off.
export function composeShortLineup({ row, site }: IComposeContext): Composed {
  if (!isPresent(row.raidId)) {
    return skip(SKIP_REASON.raidGone);
  }

  return {
    message: msg(row.text, [
      act(cid("sh", row.raidId, "go"), "Go ahead anyway", true),
      link(siteLinks.raid(site, row.raidId), "Open the raid"),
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
