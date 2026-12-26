import { cid } from "../core/custom-id";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { act, LABEL, link, loot, msg, raidUrl, when } from "./shared";
import { heldCardLines, heldText } from "./raids";

/*
 * Raid messages that ask something of the player or a leader, or say what was decided: boss requests, the
 * reserves being open and locked, and the question after a raid about attendance.
 */

// For leaders: a request to approve or decline, answered with buttons.
export function bossAsk(input: {
  requestId: string;
  from: string;
  bossName: string;
  raidName: string;
}): IOutMessage {
  return msg(
    `${input.from} asks for **${input.bossName}** in ${input.raidName}.`,
    [
      act(cid("br", input.requestId, "y"), "Approve", true),
      act(cid("br", input.requestId, "n"), "Decline"),
    ]
  );
}

// The player hears that their boss request was decided.
export function bossAnswer(input: {
  approved: boolean;
  bossName: string;
  raidName: string;
  decidedBy: string;
}): IOutMessage {
  const verdict = input.approved ? "approved" : "declined";

  return msg(
    `Your request for **${input.bossName}** in ${input.raidName} was ${verdict} by ${input.decidedBy}.`
  );
}

// The leaders hear the decision on a request they were asked about.
export function bossDecided(input: {
  from: string;
  bossName: string;
  raidName: string;
  approved: boolean;
  decidedBy: string;
}): IOutMessage {
  const verdict = input.approved ? "Approved" : "Declined";

  return msg(
    `${verdict}: ${input.from} for **${input.bossName}** in ${input.raidName}. Recorded for ${input.decidedBy}.`
  );
}

export function reservesInvite(input: {
  raidId: string;
  name: string;
  limit: number;
  site: string;
}): IOutMessage {
  return {
    ...msg(
      `Soft reserves for **${input.name}** are open. Pick up to ${input.limit} items. They lock when the raid starts.`,
      [link(loot(input.site, input.raidId), LABEL.pickReserves)]
    ),
    card: {
      title: "Soft reserves are open",
      note: input.name,
      thumb: "bot-reserves.jpg",
      text: `Pick up to ${input.limit} items.\nThey lock when the raid starts.`,
    },
  };
}

export function reservesFinal(input: {
  raidId: string;
  name: string;
  picks: string[];
  site: string;
  held?: string[];
}): IOutMessage {
  const list = input.picks.length > 0 ? input.picks.join(", ") : "none";

  return {
    ...msg(
      `Reserves for **${input.name}** are locked. Your picks: ${list}.${heldText(input.held)}`,
      [link(raidUrl(input.site, input.raidId), LABEL.openRaid)]
    ),
    card: {
      title: "Reserves are locked",
      note: input.name,
      thumb: "bot-reserves.jpg",
      lines: [
        { label: "Your picks", value: list },
        ...heldCardLines(input.held),
      ],
    },
  };
}

export function attendanceAsk(input: {
  raidId: string;
  name: string;
  startsAt: number;
}): IOutMessage {
  return {
    ...msg(
      `Did you attend **${input.name}** on ${when(input.startsAt, "D")}?`,
      [
        act(cid("at", input.raidId, "y"), "I was there", true),
        act(cid("at", input.raidId, "n"), "I wasn't there"),
      ]
    ),
    card: {
      thumb: "bot-attendance.jpg",
      title: "Were you there?",
      note: `${input.name} · ${when(input.startsAt, "D")}`,
    },
  };
}

export function attendanceSaved(attended: boolean): IOutMessage {
  return msg(
    attended
      ? "Recorded: you attended. A leader can still correct it on the site."
      : "Recorded: you were not there."
  );
}
