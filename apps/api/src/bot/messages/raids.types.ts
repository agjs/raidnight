import { type INightProgress } from "../../lib/raid-nights/raid-nights.types";

/*
 * Raid messages: announced raids (asking for an answer), standing answers, boss requests, reserves,
 * and the after-raid attendance question.
 */
export interface IAnnounce {
  raidId: string;
  name: string;
  startsAt: number;
  status: "proposed" | "confirmed";
  standing: "in" | "out" | "free" | "busy";
  site: string;
  held?: string[]; // "Held: <item> for <name>" lines, when there are holds
  community?: string; // the community the raid belongs to; a player can be in several
  raidKey?: string;
  timeZone?: string;
  now?: number; // the reader's zone and the present, to write the date in plain words
  reserves?: number; // soft reserves are open for this player: how many items they may pick
  missing?: string; // the leaders ask for players: what the raid is short of, "1 tank and 2 healers"
  needs?: string; // the raid's gear bar in a line, when it has one
  progress?: INightProgress; // on a later night of a raid: which night, and the bosses already down
}

export interface ICardBase {
  progress?: INightProgress;
  raidId: string;
  name: string;
  startsAt: number;
  site: string;
  community?: string;
  raidKey?: string;
  timeZone?: string;
  now?: number;
}
