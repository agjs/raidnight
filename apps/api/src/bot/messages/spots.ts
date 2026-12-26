import { cid } from "../core/custom-id";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { heldCardLines, heldText, thumbOf } from "./raids";
import {
  act,
  cardWhen,
  LABEL,
  link,
  listWords,
  msg,
  raidUrl,
  when,
} from "./shared";
import { type IPlanView } from "./spots.types";

interface IReserveCount {
  picked: number;
  limit: number;
}

// The player's line for a raid: role, the bosses they play and sit, and the guides, as message lines.
function planLines(plan: IPlanView): string {
  const lines = [`Role: **${plan.role}**.`];

  lines.push(
    plan.play.length > 0
      ? `You play: ${listWords(plan.play)}.`
      : "You play no boss yet."
  );

  if (plan.sit.length > 0) {
    lines.push(`You sit out: ${listWords(plan.sit)}.`);
  }

  if (plan.guides.length > 0) {
    lines.push(
      `Read up on the bosses you play:\n${plan.guides.map((guide) => `${guide.boss}: ${guide.url}`).join("\n")}`
    );
  }

  return lines.join("\n");
}

// The same line as label lines for a card.
function planCard(plan: IPlanView): { label: string; value: string }[] {
  return [
    { label: "Role", value: plan.role },
    {
      label: "You play",
      value: plan.play.length > 0 ? listWords(plan.play) : "No boss yet",
    },
    ...(plan.sit.length > 0
      ? [{ label: "You sit out", value: listWords(plan.sit) }]
      : []),
    ...(plan.guides.length > 0
      ? [
          {
            label: "Fight guides",
            value: plan.guides
              .map((guide) => `[${guide.boss}](${guide.url})`)
              .join(" · "),
          },
        ]
      : []),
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
}): IOutMessage {
  const head =
    input.hours === 24
      ? `**${input.name}** is in 24 hours, ${when(input.startsAt)}.`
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
          ? `${input.name} is tomorrow`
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
