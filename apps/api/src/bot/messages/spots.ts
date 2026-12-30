import { cid } from "../core/custom-id";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { heldCardLines, heldText, thumbOf } from "./raids";
import { act, cardWhen, LABEL, link, msg, raidUrl, when } from "./shared";
import { type IPlanView } from "./spots.types";
import { namedOrCounted, shareWords } from "../../lib/words/words";

interface IReserveCount {
  picked: number;
  limit: number;
}

/*
 * The bosses a player plays and sits, said the short way: all of them as a count, a few by name, and the
 * sit-outs by name only when there are three or fewer. The raid page has every boss and its fight guide.
 */
export function planWords(plan: IPlanView): {
  play: string | null;
  sit: string | null;
} {
  const whole = plan.play.length + plan.sit.length;

  return {
    play: plan.play.length > 0 ? shareWords(plan.play, whole, "bosses") : null,
    sit:
      plan.sit.length > 0 ? namedOrCounted(plan.sit, "boss", "bosses") : null,
  };
}

// The player's line for a raid: role, the bosses they play and sit, as message lines.
function planLines(plan: IPlanView): string {
  const words = planWords(plan);

  return [
    `Role: **${plan.role}**.`,
    words.play === null ? "You play no boss yet." : `You play: ${words.play}.`,
    ...(words.sit === null ? [] : [`You sit out: ${words.sit}.`]),
  ].join("\n");
}

// The same line as label lines for a card.
function planCard(plan: IPlanView): { label: string; value: string }[] {
  const words = planWords(plan);

  return [
    { label: "Role", value: plan.role },
    { label: "You play", value: words.play ?? "No boss yet" },
    ...(words.sit === null ? [] : [{ label: "You sit out", value: words.sit }]),
  ];
}

// Reserves still to pick, when the player has not used all of them yet; null otherwise.
function openReserves(reserves: IReserveCount | null): IReserveCount | null {
  return reserves !== null && reserves.picked < reserves.limit
    ? reserves
    : null;
}

export function spotOffer(input: {
  raidId: string;
  name: string;
  startsAt: number;
  site: string;
  plan: IPlanView;
  held?: string[];
  raidKey?: string;
  timeZone?: string;
}): IOutMessage {
  return {
    ...msg(
      `You have a spot in **${input.name}**, ${when(input.startsAt)}.\n${planLines(input.plan)}${heldText(input.held)}`,
      [
        link(raidUrl(input.site, input.raidId), LABEL.openRaid),
        act(cid("st", input.raidId, "out"), "Can't make it"),
      ]
    ),
    card: {
      title: "You have a spot",
      note: `${input.name} · ${cardWhen(input.startsAt, input.timeZone)}`,
      thumb: thumbOf(input.raidKey),
      lines: [...planCard(input.plan), ...heldCardLines(input.held)],
    },
  };
}

export function raidReminder(input: {
  hours: 24 | 1;
  raidId: string;
  name: string;
  startsAt: number;
  site: string;
  plan: IPlanView | null;
  reserves: IReserveCount | null;
  timeZone?: string;
  /** The raid is on the reader's own day: a reminder held through the night no longer says "tomorrow". */
  today?: boolean;
}): IOutMessage {
  const day = input.today === true ? "today" : "tomorrow";
  const head =
    input.hours === 24
      ? `**${input.name}** is ${day}, ${when(input.startsAt)}.`
      : `**${input.name}** starts ${when(input.startsAt)}, in about one hour.`;
  const open = openReserves(input.reserves);
  const parts = [
    head,
    ...(input.plan ? [planLines(input.plan)] : []),
    ...(open
      ? [
          `Reserves: ${open.picked} of ${open.limit} picked. They lock when the raid starts.`,
        ]
      : []),
  ];

  return {
    ...msg(parts.join("\n"), [
      link(raidUrl(input.site, input.raidId), LABEL.openRaid),
      act(cid("st", input.raidId, "out"), "Can't make it"),
    ]),
    card: {
      title:
        input.hours === 24
          ? `${input.name} is ${day}`
          : `${input.name} starts in an hour`,
      note: cardWhen(input.startsAt, input.timeZone),
      thumb: "bot-reminder.jpg",
      lines: [
        ...(input.plan ? planCard(input.plan) : []),
        ...(open
          ? [
              {
                label: "Soft reserves",
                value: `${open.picked} of ${open.limit} picked. They lock when the raid starts`,
              },
            ]
          : []),
      ],
    },
  };
}

// Replacement: someone dropped. The offer shows its time limit as a Discord relative time.
export function replacementOffer(input: {
  offerId: string;
  name: string;
  startsAt: number;
  expiresAt: number;
  role: string;
  raidKey?: string;
  timeZone?: string;
}): IOutMessage {
  return {
    ...msg(
      `A spot opened in **${input.name}**, ${when(input.startsAt)}. Role: **${input.role}**.\nThe offer closes ${when(input.expiresAt, "R")} and then goes to the next player.`,
      [
        act(cid("ro", input.offerId, "take"), "Take the spot", true),
        act(cid("ro", input.offerId, "pass"), "Pass"),
      ]
    ),
    card: {
      title: "A spot opened",
      note: `${input.name} · ${cardWhen(input.startsAt, input.timeZone)}`,
      thumb: thumbOf(input.raidKey),
      lines: [
        { label: "Role", value: input.role },
        {
          label: "Offer closes",
          value: `${when(input.expiresAt, "R")}, then it goes to the next player`,
        },
      ],
    },
  };
}

export function replacementTaken(name: string): IOutMessage {
  return msg(
    `You took a spot in **${name}**. The leader sets your line-up on the site.`
  );
}

export function replacementPassed(name: string): IOutMessage {
  return msg(`Passed on **${name}**. The spot goes to the next player.`);
}

// Used when an offer closes with no answer, or the player taps it late.
export function offerClosed(name: string, reason: string): IOutMessage {
  return msg(`This offer for **${name}** is closed: ${reason}.`);
}
