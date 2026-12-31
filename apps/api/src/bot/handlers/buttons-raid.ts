import { selfAttendance } from "../../api/attendance";
import { decideOffer } from "../../api/loot";
import { setStanding } from "../../api/standing";
import {
  removalOf,
  turnAwayIfBelow,
  type ICharacterRow,
} from "../../api/raids";
import { raidCard } from "../compose/raid-card";
import { uuidArg } from "../core/custom-id";
import { siteLinks } from "../core/links";
import { inCommunity, offerRow, raidInfo } from "../data/data";
import { type IRaidInfo } from "../data/data.types";
import { ApiErrors } from "../../lib/errors";
import { attendanceSaved } from "../messages/raid-asks";
import { LABEL, link, msg } from "../messages/shared";
import { noCharacter } from "../messages/notes";
import { replacementPassed, replacementTaken } from "../messages/spots";
import { OUT_OF_DATE } from "./buttons.constants";
import { type ButtonHandler, type IButtonCall } from "./button.types";
import { update } from "./reply";

/*
 * Buttons on a raid: the player's answer to it, a spot offer, attendance after the raid, and the go-ahead
 * button on a short line-up's notice, which no new notice carries.
 */

const RAID_GONE = "that raid is gone";

// A raid the button names, with the player's own character in it. The arguments are checked before the raid is loaded.
async function loadRaid(
  raidId: string,
  call: IButtonCall
): Promise<{ info: IRaidInfo; character: ICharacterRow | null }> {
  const info = await raidInfo(raidId);

  if (!info) {
    throw ApiErrors.conflict(RAID_GONE);
  }

  return {
    info,
    character: inCommunity(call.player, info.raid.communityId).character,
  };
}

// "in", "out" or "maybe" (a tentative yes) from a button; anything else is out of date.
function answerArg(
  value: string | undefined
): { standing: "in" | "out"; tentative: boolean } | null {
  if (value === "maybe") {
    return { standing: "in", tentative: true };
  }

  return value === "in" || value === "out"
    ? { standing: value, tentative: false }
    : null;
}

// The player's card for the raid, showing where they stand now (after an answer, or as it was on an old button).
export const handleStanding: ButtonHandler = async (call) => {
  const { player, deps, nowMs, pressedAt, first, second } = call;
  const raidId = uuidArg(first);
  const answer = answerArg(second);

  if (raidId === null || answer === null) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  const { standing, tentative } = answer;

  const { info, character } = await loadRaid(raidId, call);

  if (character === null) {
    return update(noCharacter(deps.site));
  }

  const viewer = inCommunity(player, info.raid.communityId);

  // a button from before the raid was moved answers for an evening that is gone: show the card as it is now
  if (
    pressedAt !== null &&
    info.raid.movedAt !== null &&
    pressedAt < info.raid.movedAt.getTime()
  ) {
    return update(await raidCard(info, viewer, character, deps.site, nowMs));
  }

  // a yes from a player a leader removed changes nothing: the card says only a leader can add them back
  if (
    standing === "in" &&
    (await removalOf(info.raid.id, player.id)) !== null
  ) {
    return update(await raidCard(info, viewer, character, deps.site, nowMs));
  }

  // a yes the raid's gear bar turns away: the try is kept for the leaders, and the card says what the raid asks for
  if (
    standing === "in" &&
    (await turnAwayIfBelow(info.raid, character, tentative)) !== null
  ) {
    return update(await raidCard(info, viewer, character, deps.site, nowMs));
  }

  const result = await setStanding(
    player.id,
    character,
    info.raid,
    standing,
    nowMs,
    tentative
  );
  // the message the button was on becomes the player's card for this raid, as things stand after the answer
  const fresh = (await raidInfo(raidId)) ?? info;

  return update(
    await raidCard(fresh, viewer, character, deps.site, nowMs, {
      lateCancel: result.lateCancel,
      undoMinutes: result.undoMinutes,
    })
  );
};

/*
 * "Go ahead anyway": a button no new notice carries, on messages already in leaders' Discord. A short raid stays
 * on by itself, so there is nothing to choose: the message says so and nothing is changed.
 */
export const handleShortGoAhead: ButtonHandler = async ({ deps, first }) => {
  const raidId = uuidArg(first);

  if (raidId === null) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  const info = await raidInfo(raidId);

  if (!info) {
    throw ApiErrors.conflict(RAID_GONE);
  }

  return update(
    msg(`**${info.name}** stays on unless a leader cancels it.`, [
      link(siteLinks.raid(deps.site, raidId), LABEL.openRaid),
    ])
  );
};

// A spot offer: take it or pass on it.
export const handleOffer: ButtonHandler = async ({
  player,
  nowMs,
  first,
  second,
}) => {
  const offerId = uuidArg(first);

  if (offerId === null || (second !== "take" && second !== "pass")) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  const loaded = await offerRow(offerId);

  if (!loaded) {
    throw ApiErrors.conflict("that offer is gone");
  }

  const take = second === "take";

  await decideOffer(offerId, player.id, take, nowMs);
  const name = loaded.raid?.name ?? "a raid";

  return update(take ? replacementTaken(name) : replacementPassed(name));
};

// Attendance after the raid: the player was there or was not.
export const handleAttendance: ButtonHandler = async (call) => {
  const { player, nowMs, first, second } = call;
  const raidId = uuidArg(first);

  if (raidId === null || (second !== "y" && second !== "n")) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  const { info, character } = await loadRaid(raidId, call);

  if (character === null) {
    return update(noCharacter(call.deps.site));
  }

  const attended = second === "y";

  await selfAttendance(player.id, character, info.raid, attended, nowMs);

  return update(attendanceSaved(attended));
};
