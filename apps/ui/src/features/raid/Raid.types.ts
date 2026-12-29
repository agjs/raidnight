import type { GetBody } from "@/lib/api/client.types";
import type { paths as IPaths } from "@/lib/api/schema";
import type { AttendanceMark } from "@/lib/attendance/Attendance.types";
import type { RaidRole } from "@/lib/game/Game.types";
import type { AwardHow, BossSlot } from "@/lib/raid/Raid.types";

/** The server's reading of an addon report, before its words are checked. */
export type IAddonReportBody =
  IPaths["/api/lead/raids/{id}/addon-report"]["post"]["responses"][200]["content"]["application/json"];

/** The server's list of a raid's awards. */
export type IAwardsBody =
  IPaths["/api/raids/{id}/awards"]["get"]["responses"][200]["content"]["application/json"];

export interface IAddonReportView {
  saved: boolean;
  summary: {
    attended: number;
    late: number;
    noShow: number;
    kills: number;
    wipes: number;
    items: number;
    bossesUnknown: string[];
  };
  /** One row per player who was meant to play; `changes` is false when the mark is already what the report says. */
  attendance: {
    name: string;
    result: AttendanceMark;
    was: AttendanceMark | null;
    changes: boolean;
  }[];
  loot: {
    itemName: string;
    playerName: string;
    how: AwardHow;
    onRoster: boolean;
  }[];
  /** Names the addon saw in the raid group that are not on this raid's roster. */
  strangers: string[];
}

export interface ILootAward {
  itemId: number;
  itemName: string;
  /** Null when the player is not on the raid's roster. */
  characterId: string | null;
  playerName: string;
  how: AwardHow;
  rolls: { name: string; roll: number }[];
  boss: string | null;
  awardedAt: string;
}

/** One thing a leader can do to a player's place on one boss. */
export type LineUpAction =
  | { kind: "move" | "bring"; role: RaidRole }
  | { kind: "sit" }
  | { kind: "group"; party: number; swapWith?: string } // swapWith: the member of a full group who trades places with the mover
  | { kind: "swap"; with: string }
  | { kind: "clear" };

/** The rows of the line-up a player can be dropped on. */
export type LineUpGroup = "tank" | "healer" | "damage";

/** A member a leader can sign up into an open place, with the role they would play there. */
export type IAssignable =
  GetBody<"/api/lead/raids/{id}/assignable">["players"][number];

/** A change a leader sends: a move the menu offers, or a drop on a row, where the server picks the role. */
export type LineUpChange = LineUpAction | { kind: "place"; group: LineUpGroup };

/** One change as it is sent: the raid, the boss, the player, the change, and whether later bosses follow. */
export type ILineUpChangeCall = [
  raidId: string,
  bossIndex: number,
  characterId: string,
  action: LineUpChange,
  later: boolean
];

/** A move offered for one player on one boss, with what it leaves short. */
export interface ILineUpOption {
  action: LineUpAction;
  title: string;
  hint: string;
  /** One quiet line the leader should know before choosing: the role is not one the player listed. */
  note?: string | null;
  /** Plain lines such as "leaves 1 healer of 3 needed". Empty when nothing breaks. */
  breaks: string[];
  /** Later bosses the change cannot be made on, with the reason. */
  skipped: string[];
  /** What the move leaves short in one line ("Leaves each a tank short"); the breaks are the detail behind it. */
  breaksLine: string | null;
  /** Where the move is not made, in one line ("Not on 5 bosses"); the skipped lines are the detail behind it. */
  skippedLine: string | null;
}

/** The pins as they were before a change, so the change can be undone. */
export interface ILineUpUndo {
  bossPosition: number;
  characterId: string;
  pin: { role: BossSlot; party: number | null } | null;
}

export interface ILineUpResult {
  /** The change in one line, as the toast says it: "Oxhide heals on 8 bosses. Each is a tank short." */
  summary: string;
  changed: { characterId: string; name: string }[];
  breaks: string[];
  skipped: string[];
  undo: ILineUpUndo[];
}

export type IRaidLootBody = GetBody<"/api/raids/{id}/loot">;

export type IReserveBoardBody = GetBody<"/api/raids/{id}/reserves/all">;

export type IPastRaidsBody = GetBody<"/api/past-raids">;

/** A player as the reserve board names them. */
export interface IBoardPerson {
  characterId: string;
  name: string;
}

/** An item of the raid that somebody reserved, that is held, or that the raid sells. */
export interface IBoardItem {
  id: number;
  name: string;
  bossIndex: number;
  bossName: string;
  /** Who reserved it, first pick first. */
  reservedBy: IBoardPerson[];
  heldFor: IBoardPerson | null;
  sale: {
    status: "voting" | "for_sale" | "sold";
    price: number;
    buyer: string | null;
  } | null;
}

export interface IBoardPlayer extends IBoardPerson {
  /** Signed up but on the bench. */
  standby: boolean;
  /** What they reserved, in the order they picked. */
  itemIds: number[];
}

/** Everyone's soft reserves on one raid: open to every member, read-only. */
export interface IReserveBoard {
  locked: boolean;
  players: IBoardPlayer[];
  items: IBoardItem[];
}

/** An ended raid in the list of past raids. */
export interface IPastRaid {
  raidId: string;
  name: string;
  date: string;
  /** How many were in the line-up. */
  lineUp: number;
  /** How many came. Null until attendance is marked. */
  played: number | null;
  /** The reader's own outcome there, as the server words it; null when they were not in it. */
  mine: string | null;
}

export interface IPastRaids {
  total: number;
  raids: IPastRaid[];
}
