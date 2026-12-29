import type { GetBody } from "@/lib/api/client.types";
import type { ClassName } from "@/lib/game/Game.types";
import type { AwardHow } from "@/lib/raid/Raid.types";

/** The server's record of a raid night, before its words are checked. */
export type IRaidRecordBody = GetBody<"/api/raids/{id}/record">;

/** Someone the addon's report saw: a player of the community, or a name it does not know. */
export interface IRecordPlayer {
  name: string;
  cls: ClassName | null;
  /** Null when the player is not on the raid's roster. */
  characterId: string | null;
}

/** What one player did over the fights counted. */
export interface IRecordRow {
  key: string;
  player: IRecordPlayer;
  damage: number;
  dps: number;
  healing: number;
  hps: number;
  taken: number;
  /** How often they died in the fights that counted deaths, kills and wipes alike. */
  deaths: number;
}

export interface IRecordNumbers {
  fights: number;
  /** How many of the fights the game's meter gave numbers for. */
  metered: number;
  /** How many of the fights counted deaths. At 0 the deaths are unknown and are not shown. */
  deathFights: number;
  rows: IRecordRow[];
}

export interface IRecordBoss {
  key: string;
  name: string;
  killed: boolean;
  tries: number;
  /** How long the pull that killed it took. Null when it was not killed. */
  killSeconds: number | null;
  /** Every death in the boss's fights that counted deaths. Unknown when `numbers.deathFights` is 0. */
  deaths: number;
  numbers: IRecordNumbers;
}

export interface IRecordAward {
  itemId: number;
  itemName: string;
  player: IRecordPlayer;
  how: AwardHow;
  /** The winner's own roll, where a roll decided. */
  roll: number | null;
  rolls: { name: string; roll: number }[];
  /** Null when the item belongs to no boss. */
  bossKey: string | null;
  bossName: string | null;
  /** False for what is not in the raid's loot table: crafting materials, recipes, crystals. */
  gear: boolean;
}

export interface IRaidRecord {
  /** A leader pasted the addon's report for this raid. */
  hasReport: boolean;
  night: {
    killed: number;
    bosses: number;
    tries: number;
    /** From the first pull to the last kill. Null when nothing was killed. */
    seconds: number | null;
    items: number;
  };
  whole: IRecordNumbers;
  bosses: IRecordBoss[];
  loot: IRecordAward[];
}
