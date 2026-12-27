import { siteLinks } from "../core/links";
import { msg, link, cardWhen } from "../messages/shared";
import { type Composed, type IComposeContext } from "./compose.types";
import { SKIP_REASON } from "./compose.constants";
import { raidInfoOf, skip } from "./compose.utils";
import { nonEmptyText } from "../core/text";
import { raidCard } from "./raid-card";
import { CANCEL_KEEPS, RESTORE_BACK, RESTORE_NONE } from "../../api/raids";

/*
 * The player's card for a raid, and the notices that replace it when the raid is cancelled or restored.
 */

/*
 * The card as it stands now: sent fresh when the line-up settles without a place for the player, edited in
 * place after a change the player made themselves.
 */
export async function composeRaidCard({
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

  // a cancelled raid: the card of a player who never signed up says so where it is, without a new message
  if (info.raid.status === "cancelled" && row.kind === "raid-card") {
    return {
      message: msg(
        `**${info.name}**, ${cardWhen(info.raid.startsAt.getTime(), player.timeZone)}, was cancelled.`,
        [link(siteLinks.yourPage(site), "Open my page")]
      ),
    };
  }

  if (info.raid.status !== "proposed" && info.raid.status !== "confirmed") {
    return skip(SKIP_REASON.raidOver);
  }

  return { message: await raidCard(info, player, character, site, nowMs) };
}

// The notice replaces the player's card for the raid, in their own time zone.
export async function composeRaidChange({
  row,
  player,
  site,
}: IComposeContext): Promise<Composed> {
  const info = await raidInfoOf(row.raidId);

  if (!info) {
    return skip(SKIP_REASON.raidGone);
  }

  const back = row.kind === "raid-restored";

  // restored and cancelled again (or the other way round) before this went out: the later notice says it
  if (back !== (info.raid.status !== "cancelled")) {
    return skip(back ? "the raid is cancelled again" : "the raid is back on");
  }

  const at = `**${info.name}**, ${cardWhen(info.raid.startsAt.getTime(), player.timeZone)},`;
  const by = typeof row.payload.by === "string" ? row.payload.by : "a leader";
  const why = nonEmptyText(row.payload.why);

  return {
    message: msg(changeText(row, at, by, why), [
      link(
        back ? siteLinks.raid(site, info.raid.id) : siteLinks.yourPage(site),
        back ? "Open the raid" : "Open my page"
      ),
    ]),
  };
}

/*
 * The words follow what happened to the player's soft reserves and holds, as the notice's payload marks it. A
 * notice without the mark (or with a reason, which no new notice has) claims nothing about them.
 */
function changeText(
  row: IComposeContext["row"],
  at: string,
  by: string,
  why: string | null
): string {
  if (row.kind === "raid-restored") {
    return `${at} is back on, restored by ${by}.\n${row.payload.back === true ? RESTORE_BACK : RESTORE_NONE}`;
  }

  if (why !== null) {
    return `${at} is called off: ${why}.\nYou are free then.`;
  }

  if (row.payload.kept !== true) {
    return `${at} was cancelled by ${by}.`;
  }

  return `${at} was cancelled by ${by}.\n${CANCEL_KEEPS}`;
}
