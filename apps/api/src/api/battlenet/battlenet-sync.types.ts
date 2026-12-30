import { type characterRaidEntry } from "../../clients/postgres/schema";
import {
  type parseEquipment,
  type parseProfessions,
  type parseTalents,
} from "../../lib/blizzard/blizzard-map";

export type RaidEntryRow = typeof characterRaidEntry.$inferInsert;

export interface ISyncCharacter {
  region: string;
  firstName: string;
  surname: string;
  faction: string;
}

export type IParsedEquipment = ReturnType<typeof parseEquipment>;

export type IGearRead =
  | { kind: "ok"; parsed: IParsedEquipment }
  | { kind: "failed"; errorKind: string; message: string };

export type IProfessionRow = ReturnType<typeof parseProfessions>[number];

export interface ILooksUpdate {
  avatarUrl?: string;
  talents?: ReturnType<typeof parseTalents>;
}

export type RefreshResult =
  | {
      status: "synced";
      items: number;
      matched: number;
      unmatched: number;
      skipped: number;
    }
  | { status: "missing" }
  | { status: "error"; kind: string; message: string };
