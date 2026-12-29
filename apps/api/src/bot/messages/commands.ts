import { siteLinks } from "../core/links";
import { cid } from "../core/custom-id";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { STATE } from "./commands.constants";
import { type IRaidLine } from "./commands.types";
import { heldLines, heldText } from "./raids";
import { planWords } from "./spots";
import { type IPlanView } from "./spots.types";
import { act, answerButtons, chunk, link, msg, raidUrl, when } from "./shared";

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
        ...heldLines(line.held),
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

/*
 * Where the player stands and what they play, in one sentence: "You are signed up as Ranged, on all 13 bosses."
 * A player with no place on the roster gets the standing alone.
 */
function statusSentence(
  standing: IRaidLine["standing"],
  plan: IPlanView | null
): string {
  if (plan === null) {
    return STATE[standing];
  }

  const words = planWords(plan);
  const bosses = words.play === null ? "with no boss yet" : `on ${words.play}`;
  const sit = words.sit === null ? "" : ` You sit out ${words.sit}.`;

  return standing === "in"
    ? `You are signed up as **${plan.role}**, ${bosses}.${sit}`
    : `${STATE[standing]} Your place: **${plan.role}**, ${bosses}.${sit}`;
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
    `**${input.name}**, ${when(input.startsAt)}. ${statusSentence(input.standing, input.plan)}`,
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
  return msg(`Your availability:\n${ranges}`, [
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
      "/availability the days you can usually raid",
      "/why why your plan looks like this",
      "/cancel tell us you can't make a raid",
      "/messages stop or start messages from me",
      "/help this list",
    ].join("\n"),
    [
      act(cid("cm", "raids"), "Raids"),
      act(cid("cm", "status"), "Status"),
      act(cid("cm", "times"), "Availability"),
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
