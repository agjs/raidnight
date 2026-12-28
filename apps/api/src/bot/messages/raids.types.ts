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
  needs?: string; // the raid's gear bar in a line, when it has one
}

export interface ICardBase {
  raidId: string;
  name: string;
  startsAt: number;
  site: string;
  community?: string;
  raidKey?: string;
  timeZone?: string;
  now?: number;
}
