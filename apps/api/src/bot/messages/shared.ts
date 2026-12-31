import { cid } from "../core/custom-id";
import { siteLinks } from "../core/links";
import { discordTime, plainTime } from "../core/time";
import { type TimeStyle } from "../core/time.types";
import {
  type Button,
  type IOutMessage,
} from "../../clients/discord/discord-transport.types";

// Button labels used by more than one builder.
export const LABEL = {
  openRaid: "Open the raid",
  openMyPage: "Open my page",
  pickReserves: "Pick my reserves",
} as const;

// Helpers shared by the message builders. Builders are pure: data in, text and buttons out.
export const act = (id: string, label: string, primary = false): Button => ({
  kind: "action",
  id,
  label,
  primary,
});

export const link = (url: string, label: string): Button => ({
  kind: "link",
  url,
  label,
});

export const msg = (content: string, ...rows: Button[][]): IOutMessage => ({
  content,
  rows: rows.filter((row) => row.length > 0),
});

// Items in rows of at most `size`; five is the most Discord allows in one row.
export function chunk<T>(items: T[], size = 5): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, rowIndex) =>
    items.slice(rowIndex * size, (rowIndex + 1) * size)
  );
}

export const when = (ms: number, style: TimeStyle = "F") =>
  discordTime(ms, style);

// The date for a card: plain words in the reader's zone when it is known, Discord's own timestamp otherwise.
export const cardWhen = (ms: number, timeZone?: string) =>
  timeZone === undefined ? discordTime(ms, "F") : plainTime(ms, timeZone);

export const raidUrl = siteLinks.raid;

export const loot = siteLinks.loot;

// A yes that is not sure yet.
export const tentativeButton = (raidId: string) =>
  act(cid("st", raidId, "maybe"), "Tentative");

// The answers of a player who is signed up: a tentative one can make it sure, a sure one can make it tentative.
export const signedButtons = (raidId: string, tentative: boolean) => [
  tentative
    ? act(cid("st", raidId, "in"), "I can make it", true)
    : tentativeButton(raidId),
  act(cid("st", raidId, "out"), "Can't make it"),
];

// standing is the player's current answer; the button offers the other one.
export const standingButton = (raidId: string, standing: "in" | "out") =>
  standing === "in"
    ? act(cid("st", raidId, "out"), "Can't make it")
    : act(cid("st", raidId, "in"), "I can make it", true);

// Someone who has not answered gets both answers; after an answer, only the other one.
export const answerButtons = (
  raidId: string,
  standing: "in" | "out" | "free" | "busy"
) =>
  standing === "in" || standing === "out"
    ? [standingButton(raidId, standing)]
    : [
        act(cid("st", raidId, "in"), "I can make it", true),
        tentativeButton(raidId),
        act(cid("st", raidId, "out"), "Can't make it"),
      ];
