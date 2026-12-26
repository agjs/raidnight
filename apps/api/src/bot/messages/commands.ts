import { siteLinks } from "../core/links";
import { cid } from "../core/custom-id";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { STATE } from "./commands.constants";
import { type IRaidLine } from "./commands.types";
import { heldText } from "./raids";
import { type IPlanView } from "./spots.types";
import {
  act,
  answerButtons,
  chunk,
  link,
  listWords,
  msg,
  raidUrl,
  when,
} from "./shared";

// Lines shown per list: the slash commands and the cancel picker show at most five raids.
const LIST_LIMIT = 5;

export function raidsList(lines: IRaidLine[], site: string): IOutMessage {
  if (lines.length === 0) {
    return msg("No raids are planned yet.");
  }

  const text = lines
    .map((line) =>
      [
        `**${line.name}**, ${when(line.startsAt)}. ${STATE[line.standing]}`,
        ...(line.held ?? []),
      ].join("\n")
    )
    .join("\n\n");
  const rows = lines
    .slice(0, LIST_LIMIT)
    .map((line) => [
      ...answerButtons(line.raidId, line.standing),
      link(raidUrl(site, line.raidId), `Open ${line.name}`),
    ]);

  return {
    content: `Planned raids:\n\n${text}`,
    rows,
  };
}

// The player's role and bosses in a status line, or nothing when they are not on the roster.
function planSentence(plan: IPlanView | null): string {
  if (plan === null) {
    return "";
  }

  const playPart = listWords(plan.play);
  const sitPart =
    plan.sit.length > 0 ? ` You sit out ${listWords(plan.sit)}.` : "";

  return `\nRole: **${plan.role}**. You play ${playPart === "" ? "no boss yet" : playPart}.${sitPart}`;
}

export function statusReply(input: {
  raidId: string;
  name: string;
  startsAt: number;
  site: string;
  standing: IRaidLine["standing"];
  plan: IPlanView | null;
}): IOutMessage {
  return msg(
    `**${input.name}**, ${when(input.startsAt)}. ${STATE[input.standing]}${planSentence(input.plan)}`,
    [
      link(raidUrl(input.site, input.raidId), "Open the raid"),
      ...answerButtons(input.raidId, input.standing),
    ]
  );
}

export function reservesReply(input: {
  raidId: string;
  name: string;
  picks: string[];
  limit: number;
  locked: boolean;
  site: string;
  held?: string[];
}): IOutMessage {
  const list =
    input.picks.length > 0 ? input.picks.join(", ") : "none picked yet";
  const state = input.locked
    ? "Reserves are locked for this raid."
    : "Reserves are open until the raid starts.";

  return msg(
    `Your reserves for **${input.name}**: ${list} (up to ${input.limit}). ${state}${heldText(input.held)}`,
    ...(input.locked
      ? []
      : [[link(siteLinks.loot(input.site, input.raidId), "Pick my reserves")]])
  );
}

export function timesReply(ranges: string, site: string): IOutMessage {
  return msg(`Your usual raid times:\n${ranges}`, [
    act(cid("wk", "change"), "Change a day"),
    link(siteLinks.yourPage(site), "Edit on the site"),
  ]);
}

export function cancelPick(raids: IRaidLine[]): IOutMessage {
  return raids.length === 0
    ? msg("You are not signed up for any planned raid.")
    : msg(
        "Which raid can't you make?",
        ...chunk(
          raids
            .slice(0, LIST_LIMIT)
            .map((raid) =>
              act(cid("st", raid.raidId, "out"), `Can't make ${raid.name}`)
            )
        )
      );
}

export function helpReply(): IOutMessage {
  return msg(
    [
      "Commands:",
      "/raids planned raids and your status",
      "/status your spot for the next raid",
      "/reserves your reserve picks",
      "/times your usual raid times",
      "/why why your plan looks like this",
      "/cancel tell us you can't make a raid",
      "/messages stop or start messages from me",
      "/help this list",
    ].join("\n"),
    [
      act(cid("cm", "raids"), "Raids"),
      act(cid("cm", "status"), "Status"),
      act(cid("cm", "times"), "Times"),
    ]
  );
}

// The bot's messages switched off or on again. The button is the same command, so it turns them back.
export function messagesReply(off: boolean, site: string): IOutMessage {
  return off
    ? msg(
        "Messages are off: I will not write to you again. Raids, answers and offers are on the website. Your leaders see that I cannot reach you.",
        [
          act(cid("cm", "messages"), "Turn messages back on", true),
          link(site, "Open the website"),
        ]
      )
    : msg(
        "Messages are on again: I will tell you about raids, your place and open spots.",
        [act(cid("cm", "messages"), "Stop messages")]
      );
}
