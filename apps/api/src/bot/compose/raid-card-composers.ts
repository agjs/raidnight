import { siteLinks } from "../core/links";
import { msg, link, cardWhen } from "../messages/shared";
import { type Composed, type IComposeContext } from "./compose.types";
import { SKIP_REASON } from "./compose.constants";
import { raidInfoOf, skip } from "./compose.utils";
import { nonEmptyText } from "../core/text";
import { raidCard } from "./raid-card";
import { standingFor } from "../data/data";
import { ROLE_WORD } from "../../lib/lineup-edit/lineup-edit.constants";
import { ROLES } from "../../lib/roles/roles.constants";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import {
  A_LEADER,
  CANCEL_KEEPS,
  removalOf,
  RESTORE_BACK,
  RESTORE_NONE,
} from "../../api/raids";

/*
 * The player's card for a raid, and the notices that replace it when the raid is cancelled or restored, or when
 * a leader takes the player out of it or adds them back.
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

/*
 * A leader removed the player, or added them back. Either notice replaces the player's card for the raid: the
 * first is the card of a removed player, the second their card as it stands again, under one line saying who
 * added them back. A notice the other one has overtaken before it went out is not sent.
 */
export async function composeRemoval({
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

  if (info.raid.status !== "proposed" && info.raid.status !== "confirmed") {
    return skip(SKIP_REASON.raidOver);
  }

  const removed = (await removalOf(info.raid.id, player.id)) !== null;
  const card = await raidCard(info, player, character, site, nowMs, {
    kept: row.payload.kept === true,
  });

  if (row.kind === "raid-removed") {
    return removed ? { message: card } : skip("the player was added back");
  }

  if (removed) {
    return skip("the player was removed again");
  }

  const by = typeof row.payload.by === "string" ? row.payload.by : A_LEADER;
  const back = row.payload.restored === true ? ` ${RESTORE_BACK}` : "";

  return {
    message: underLead(
      card,
      `${by} added you back to **${info.name}**.${back}`
    ),
  };
}

// A card with one line over it saying what a leader just did.
function underLead(card: IOutMessage, lead: string): IOutMessage {
  return {
    ...card,
    content: `${lead}\n${card.content}`,
    card: card.card ? { ...card.card, text: lead } : undefined,
  };
}

/*
 * A leader let the player in despite the raid's gear bar. The notice is their card for the raid as it stands now,
 * under one line saying who let them in.
 */
export async function composeLetIn({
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

  if (info.raid.status !== "proposed" && info.raid.status !== "confirmed") {
    return skip(SKIP_REASON.raidOver);
  }

  const by = typeof row.payload.by === "string" ? row.payload.by : A_LEADER;
  const card = await raidCard(info, player, character, site, nowMs);

  return {
    message: underLead(
      card,
      `${by} let you in to **${info.name}**. You are signed up.`
    ),
  };
}

/*
 * A leader signed the player up on their behalf. The notice is their card for the raid as it stands now, with its
 * button to say they can't make it, under one line saying who signed them up and in which role. A player who has
 * said no since, or was removed, is not told they are in.
 */
export async function composeSignedUp({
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

  if (info.raid.status !== "proposed" && info.raid.status !== "confirmed") {
    return skip(SKIP_REASON.raidOver);
  }

  const { standing } = await standingFor(info.raid, character);

  if (
    standing !== "in" ||
    (await removalOf(info.raid.id, player.id)) !== null
  ) {
    return skip("the player is no longer signed up");
  }

  const by = typeof row.payload.by === "string" ? row.payload.by : A_LEADER;
  const role = ROLES.find((known) => known === row.payload.role);
  const as = role === undefined ? "" : ` as ${ROLE_WORD[role]}`;
  const card = await raidCard(info, player, character, site, nowMs);

  return {
    message: underLead(
      card,
      `${by} signed you up for **${info.name}**${as}. Can't make it? Say so below.`
    ),
  };
}

/*
 * A leader split a raid in two teams, or moved the player between them: which team they are in, over their card for
 * it. The team is read again now, because the leader may have moved them on while the message waited.
 */
export async function composeTeam({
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

  if (info.raid.status !== "confirmed" && info.raid.status !== "proposed") {
    return skip(SKIP_REASON.raidOver);
  }

  const { standing, setAside } = await standingFor(info.raid, character);

  if (standing !== "in") {
    return skip("the player is in the other team or no longer signed up");
  }

  const by = typeof row.payload.by === "string" ? row.payload.by : A_LEADER;
  const card = await raidCard(info, player, character, site, nowMs);

  return {
    message: underLead(
      card,
      teamLead({
        by,
        name: info.name,
        setAside,
        newTime: row.payload.newTime === true,
      })
    ),
  };
}

function teamLead(view: {
  by: string;
  name: string;
  setAside: boolean;
  newTime: boolean;
}): string {
  if (view.setAside) {
    return `${view.by} put you on standby for **${view.name}**.`;
  }

  const ask = view.newTime
    ? " It is at another time, so please say if you can make it."
    : " Can't make it? Say so below.";

  return `${view.by} put you in **${view.name}**.${ask}`;
}
