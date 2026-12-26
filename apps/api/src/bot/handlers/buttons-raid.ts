import { selfAttendance } from "../../api/attendance";
import { proceedShort } from "../../api/lead";
import { decideOffer } from "../../api/loot";
import { setStanding } from "../../api/standing";
import { type ICharacterRow } from "../../api/raids";
import { raidCard } from "../compose/raid-card";
import { uuidArg } from "../core/custom-id";
import { siteLinks } from "../core/links";
import { inCommunity, offerRow, raidInfo } from "../data/data";
import { type IRaidInfo } from "../data/data.types";
import { ApiErrors } from "../../lib/errors";
import { attendanceSaved } from "../messages/raid-asks";
import { LABEL, link, msg } from "../messages/shared";
import { noCharacter, notLeader } from "../messages/notes";
import { replacementPassed, replacementTaken } from "../messages/spots";
import { LEADER_ROLES, OUT_OF_DATE } from "./buttons.constants";
import { type ButtonHandler, type IButtonCall } from "./button.types";
import { update } from "./reply";

/*
 * Buttons on a raid: the player's answer to it, the leader's go-ahead for a short line-up, a spot offer,
 * and attendance after the raid.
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

// "in" or "out" from a button; anything else is out of date.
function answerArg(value: string | undefined): "in" | "out" | null {
  return value === "in" || value === "out" ? value : null;
}

// The player's card for the raid, showing where they stand now (after an answer, or as it was on an old button).
export const handleStanding: ButtonHandler = async (call) => {
  const { player, deps, nowMs, pressedAt, first, second } = call;
  const raidId = uuidArg(first);
  const standing = answerArg(second);

  if (raidId === null || standing === null) {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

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

  const result = await setStanding(
    player.id,
    character,
    info.raid,
    standing,
    nowMs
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

// A leader's go-ahead for a line-up that settled short. Anyone else gets the leaders-only reply.
export const handleShortGoAhead: ButtonHandler = async ({
  player,
  deps,
  first,
  second,
}) => {
  const raidId = uuidArg(first);

  if (raidId === null || second !== "go") {
    throw ApiErrors.conflict(OUT_OF_DATE);
  }

  const info = await raidInfo(raidId);

  if (!info) {
    throw ApiErrors.conflict(RAID_GONE);
  }

  const role = inCommunity(player, info.raid.communityId).role;

  if (!LEADER_ROLES.includes(role)) {
    return update(notLeader());
  }

  await proceedShort(info.raid);

  return update(
    msg(
      `**${info.name}** goes ahead short. Nobody is released; open places stay on offer.`,
      [link(siteLinks.raid(deps.site, raidId), LABEL.openRaid)]
    )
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
