import { plainTime, plainUntil } from "../core/time";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { linesOrCounted } from "../../lib/words/words";
import {
  continuesLine,
  nightCardLine,
} from "../../lib/raid-nights/raid-nights";
import { type INightProgress } from "../../lib/raid-nights/raid-nights.types";
import { ASK } from "./raids.constants";
import { type IAnnounce, type ICardBase } from "./raids.types";
import {
  answerButtons,
  LABEL,
  link,
  loot,
  msg,
  raidUrl,
  signedButtons,
  standingButton,
  tentativeButton,
  when,
} from "./shared";

// Raids that have their own emblem for the card (cut from art/ui/bot-icons.png). Others get the general one.
const PAINTED_RAID_KEYS = new Set([
  "barrow-deeps",
  "hyjal-summit",
  "onyxias-lair",
]);

export const thumbOf = (raidKey: string | undefined) =>
  raidKey !== undefined && PAINTED_RAID_KEYS.has(raidKey)
    ? `bot-raid-${raidKey}.jpg`
    : "bot-call.jpg";

// The date on a card: plain words in the reader's zone when it is known, Discord's own timestamp otherwise.
export function whenPlain(view: {
  startsAt: number;
  timeZone?: string;
  now?: number;
}): string {
  if (view.timeZone === undefined) {
    return when(view.startsAt);
  }

  const until =
    view.now === undefined ? "" : plainUntil(view.startsAt, view.now);

  return `${plainTime(view.startsAt, view.timeZone)}${until === "" ? "" : ` · ${until}`}`;
}

// " in <community>" after a raid's name, when the raid belongs to a community.
function inCommunity(community: string | undefined): string {
  return community === undefined || community === "" ? "" : ` in ${community}`;
}

// " · <community>" on a card's note line, when the raid belongs to a community.
function communityNote(community: string | undefined): string {
  return community === undefined || community === "" ? "" : ` · ${community}`;
}

// On a later night of a raid: which night it is and the bosses already down. As a card line, and in a message.
function nightCardLines(progress: INightProgress | undefined) {
  return progress === undefined ? [] : [nightCardLine(progress)];
}

function nightText(progress: INightProgress | undefined): string {
  return nightCardLines(progress)
    .map((line) => `\n${line.label}: ${line.value}.`)
    .join("");
}

// The reserves sentence in a message, when soft reserves are open for the player.
function reservesSentence(reserves: number | undefined): string {
  const count = reserves ?? 0;

  return count > 0
    ? `\nSoft reserves are open: pick up to ${count} items before the raid starts.`
    : "";
}

// The soft reserves line on a card, when they are open for the player.
function reservesCardLines(reserves: number | undefined) {
  const count = reserves ?? 0;

  return count > 0
    ? [
        {
          label: "Soft reserves",
          value: `Open: pick up to ${count} items before the raid starts`,
        },
      ]
    : [];
}

/*
 * The raid's held items as lines, "Held: <item> for <name>": up to three by name, more as one line with the
 * count. The raid page lists every one.
 */
export function heldLines(held: string[] | undefined): string[] {
  return linesOrCounted(
    held ?? [],
    (count) => `Held: ${count} items. The raid page lists them.`
  );
}

// The held lines in a message, one per line.
export function heldText(held: string[] | undefined): string {
  const lines = heldLines(held);

  return lines.length > 0 ? `\n${lines.join("\n")}` : "";
}

// Held lines on a card: the "Held:" prefix moves into the label.
export function heldCardLines(held: string[] | undefined) {
  return heldLines(held).map((line) => ({
    label: "Held",
    value: line.replace(/^Held:\s*/, ""),
  }));
}

// What the first line says of the raid: that it is on, that it goes on from another night, or who it needs.
function announcedHead(announce: IAnnounce): string {
  const where = inCommunity(announce.community);
  const needs =
    announce.missing === undefined ? "" : `needs ${announce.missing}`;
  const at = when(announce.startsAt);

  if (announce.progress !== undefined) {
    return `**${announce.name}** continues${where}${needs === "" ? "" : ` and ${needs}`}: ${at}.`;
  }

  if (needs !== "") {
    return `**${announce.name}**${where} ${needs}: ${at}.`;
  }

  return `**${announce.name}** is ${announce.status}${where}: ${at}.`;
}

// The same on the card, as the note under the raid's name.
function announcedNote(announce: IAnnounce): string {
  if (announce.progress !== undefined) {
    return announce.timeZone === undefined
      ? "Continues an earlier night"
      : continuesLine(announce.progress, announce.timeZone);
  }

  if (announce.missing !== undefined) {
    return "Players needed";
  }

  return announce.status === "confirmed"
    ? "Raid confirmed"
    : "Raid proposed, not confirmed yet";
}

// A raid was proposed or confirmed, or asks for the players it misses: says whose raid it is and asks for an answer, with the matching buttons.
export function raidAnnounced(announce: IAnnounce): IOutMessage {
  const head = announcedHead(announce);
  const body = ASK[announce.standing].line;
  // one message, not two: a confirmed raid says in the same card that reserves are open
  const reserves = reservesSentence(announce.reserves);
  const reservesButtons =
    (announce.reserves ?? 0) > 0
      ? [link(loot(announce.site, announce.raidId), LABEL.pickReserves)]
      : [];

  const needs = announce.needs === undefined ? "" : `\n${announce.needs}`;

  return {
    ...msg(
      `${head}${nightText(announce.progress)}${needs}\n${body}${reserves}${heldText(announce.held)}`,
      [
        ...answerButtons(announce.raidId, announce.standing),
        ...reservesButtons,
        link(raidUrl(announce.site, announce.raidId), LABEL.openRaid),
      ]
    ),
    card: {
      title: announce.name,
      note: `${announcedNote(announce)}${communityNote(announce.community)}`,
      lines: [
        { label: "When", value: whenPlain(announce) },
        ...nightCardLines(announce.progress),
        ...(announce.missing === undefined
          ? []
          : [{ label: "Needed", value: announce.missing }]),
        ...(announce.needs === undefined
          ? []
          : [{ label: "Gear", value: announce.needs }]),
        { label: "You", value: ASK[announce.standing].short },
        ...reservesCardLines(announce.reserves),
        ...heldCardLines(announce.held),
      ],
      thumb: thumbOf(announce.raidKey),
    },
  };
}

// Reply after a standing button press; the button flips to the other answer.
export function standingSaved(input: {
  raidId: string;
  name: string;
  standing: "in" | "out";
  lateCancel: boolean;
  site: string;
  reserves?: number;
}): IOutMessage {
  const reserveCount = input.reserves ?? 0;
  const pick =
    input.standing === "in" && reserveCount > 0
      ? ` Soft reserves are open: pick up to ${reserveCount} items.`
      : "";
  const text =
    input.standing === "in"
      ? `Noted: you are signed up for **${input.name}**.${pick}`
      : `Noted: you are out of **${input.name}**.`;
  const late =
    input.standing === "out" && input.lateCancel
      ? " It starts soon, so this is recorded as a late cancel."
      : "";

  return msg(text + late, [
    standingButton(input.raidId, input.standing),
    ...(pick === ""
      ? []
      : [link(loot(input.site, input.raidId), LABEL.pickReserves)]),
    link(raidUrl(input.site, input.raidId), LABEL.openRaid),
  ]);
}

// The player said yes and the line-up has not settled: they are signed up, and told when they hear their place.
export function raidSigned(
  view: ICardBase & {
    settlesAt: number | null;
    reserves?: number;
    tentative?: boolean;
  }
): IOutMessage {
  const signed =
    view.tentative === true ? "signed up as tentative" : "signed up";
  const settles =
    view.settlesAt === null
      ? "Places are told once the line-up settles."
      : `Places are told ${view.timeZone === undefined ? when(view.settlesAt) : plainTime(view.settlesAt, view.timeZone)}.`;
  const reserves = reservesSentence(view.reserves);
  const reservesButtons =
    (view.reserves ?? 0) > 0
      ? [link(loot(view.site, view.raidId), LABEL.pickReserves)]
      : [];

  return {
    ...msg(
      `You are ${signed} for **${view.name}**${inCommunity(view.community)}: ${when(view.startsAt)}.${nightText(view.progress)}\n${settles}${reserves}`,
      [
        ...signedButtons(view.raidId, view.tentative === true),
        ...reservesButtons,
        link(raidUrl(view.site, view.raidId), LABEL.openRaid),
      ]
    ),
    card: {
      title: view.name,
      note: `You are ${signed}${communityNote(view.community)}`,
      lines: [
        { label: "When", value: whenPlain(view) },
        ...nightCardLines(view.progress),
        { label: "Your place", value: settles },
        ...reservesCardLines(view.reserves),
      ],
      thumb: thumbOf(view.raidKey),
    },
  };
}

// The line-up settled without a place for the player: they wait, and are asked at once if one opens.
export function raidStandby(view: ICardBase & { role: string }): IOutMessage {
  const body = `No place is open for a ${view.role} right now. If one opens you are asked at once.`;

  return {
    ...msg(
      `You are on standby for **${view.name}**${inCommunity(view.community)}: ${when(view.startsAt)}.\n${body}`,
      [
        standingButton(view.raidId, "in"),
        link(raidUrl(view.site, view.raidId), LABEL.openRaid),
      ]
    ),
    card: {
      title: view.name,
      note: `You are on standby${communityNote(view.community)}`,
      lines: [
        { label: "When", value: whenPlain(view) },
        { label: "Your place", value: `None open for a ${view.role} yet` },
        { label: "Next", value: "You are asked at once if one opens" },
      ],
      thumb: thumbOf(view.raidKey),
    },
  };
}

// The player said they can't make it. A late cancel counts against them; a slip can be undone for a while.
export function raidDeclined(
  view: ICardBase & { lateCancel?: boolean; undoMinutes?: number }
): IOutMessage {
  const undoMinutes = view.undoMinutes ?? 0;
  const undo =
    undoMinutes > 0
      ? ` A slip? Your place is kept for ${undoMinutes} minutes.`
      : "";
  const late =
    (view.lateCancel === true
      ? " It starts soon and you had a place, so this counts as a late cancel."
      : "") + undo;

  return {
    ...msg(
      `You said you can't make **${view.name}**${inCommunity(view.community)}: ${when(view.startsAt)}.${late}`,
      [
        standingButton(view.raidId, "out"),
        tentativeButton(view.raidId),
        link(raidUrl(view.site, view.raidId), LABEL.openRaid),
      ]
    ),
    card: {
      title: view.name,
      note: `You said you can't make it${communityNote(view.community)}`,
      // one idea a row: the late cancel, then the time left to take it back
      lines: [
        { label: "When", value: whenPlain(view) },
        ...(view.lateCancel === true
          ? [
              {
                label: "Late cancel",
                value: "It starts soon and you had a place",
              },
            ]
          : []),
        ...(undoMinutes > 0
          ? [
              {
                label: "A slip?",
                value: `Your place is kept for ${undoMinutes} minutes`,
              },
            ]
          : []),
      ],
      thumb: thumbOf(view.raidKey),
    },
  };
}

/*
 * The raid's gear bar stands in the way of the player's yes: what it asks for, where the player stands, and that
 * a leader can let them in. No yes button, since a yes changes nothing; they can still say they can't make it.
 */
export function raidGearNeeded(
  view: ICardBase & {
    needs: string;
    why: string;
    rows: { gear: string; next: string };
  }
): IOutMessage {
  const head = `**${view.name}**${inCommunity(view.community)}: ${when(view.startsAt)}.`;

  return {
    ...msg(`${head}\n${view.why}`, [
      link(raidUrl(view.site, view.raidId), LABEL.openRaid),
    ]),
    card: {
      title: view.name,
      note: `${view.needs}${communityNote(view.community)}`,
      lines: [
        { label: "When", value: whenPlain(view) },
        // the heading says what the raid asks for; the rows say where the player stands and what to do
        { label: "Your gear", value: view.rows.gear },
        { label: "Next", value: view.rows.next },
      ],
      thumb: thumbOf(view.raidKey),
    },
  };
}

/** The player was put in the other team of a raid that was split: the card says which, and links there. */
export function raidOtherTeam(
  view: ICardBase & { team: { letter: string; raidId: string } }
): IOutMessage {
  return msg(
    `This raid has two teams now, and you are in **Team ${view.team.letter}**. Your card for it says when and with whom.`,
    [link(raidUrl(view.site, view.team.raidId), LABEL.openRaid)]
  );
}

/*
 * A leader took the player out of the raid: who, the reason if one was given, and that it is no mark against
 * them. No answer button: only a leader can add them back.
 */
export function raidRemoved(
  view: ICardBase & { by: string; reason: string | null; kept: boolean }
): IOutMessage {
  const head = `${view.by} removed you from **${view.name}**${inCommunity(view.community)}: ${when(view.startsAt)}.`;
  const why = view.reason === null ? "" : `\nReason: "${view.reason}"`;
  const note = `It does not count against your record. Only a leader can add you back.${view.kept ? " Your soft reserves and holds are kept in case you are." : ""}`;

  return {
    ...msg(`${head}${why}\n${note}`, [
      link(raidUrl(view.site, view.raidId), LABEL.openRaid),
    ]),
    card: {
      title: view.name,
      note: `${view.by} removed you from this raid${communityNote(view.community)}`,
      lines: [
        { label: "When", value: whenPlain(view) },
        ...(view.reason === null
          ? []
          : [{ label: "Reason", value: view.reason }]),
        { label: "Your record", value: "It does not count against you" },
        { label: "Coming back", value: "Only a leader can add you back" },
        ...(view.kept
          ? [{ label: "Reserves", value: "Soft reserves and holds are kept" }]
          : []),
      ],
      thumb: thumbOf(view.raidKey),
    },
  };
}
