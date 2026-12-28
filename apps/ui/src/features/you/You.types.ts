import type { GetBody } from "@/lib/api/client.types";
import type { ICharacter } from "@/lib/character/Character.types";

export interface IPastRaid {
  raidId: string;
  date: string;
  raidName: string;
  /** What happened, e.g. "Attended, sat out 2 of 9 bosses". */
  outcome: string;
  /** Short label for the calendar's past day, e.g. "Attended", "Benched", "Sat out 2". */
  shortLabel: string;
}

export interface IDecision {
  id: string;
  title: string;
  body: string;
}

/** The "Why?" answer for one decision about the signed-in player, worded from the stored record. */
export interface IWhyAnswer {
  title: string;
  paragraphs: string[];
  numbers: { label: string; value: string }[];
}

export interface IMyPage {
  character: ICharacter;
  usualMinutes: number;
  attended: { attended: number; of: number };
  benchedCount: number;
  noShows: number;
  lateCancels: number;
  /** The player switched the bot's Discord messages off. */
  messagesOff: boolean;
  /** score 0: not known yet. roleAverage: the average of players with the same main role, 0 when there is none. */
  gear: { score: number; roleAverage: number; role: string };
  past: IPastRaid[];
  decisions: IDecision[];
}

export type IRangedAverageBody = GetBody<"/api/gear/ranged-average">;

export type IMyMessagesBody = GetBody<"/api/me/messages">;

export type IWhyBody = GetBody<"/api/me/decisions/{id}/why">;
