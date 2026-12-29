import { type How, type IAddonReport, type IBossRef } from "./addon.types";

// A roster character as the record names them: the first name the site shows, and their class.
export interface IRecordChar {
  id: string;
  firstName: string;
  surname: string;
  benched: boolean;
  cls: string;
}

// An award as the loot_awards table keeps it.
export interface IRecordAward {
  itemId: number;
  itemName: string;
  characterId: string | null;
  playerName: string;
  bossId: number | null;
  how: How;
  rolls: { name: string; roll: number }[];
  awardedAt: Date;
}

export interface IRecordInput {
  // Null when no report was pasted for the raid.
  report: IAddonReport | null;
  roster: IRecordChar[];
  bosses: IBossRef[];
  awards: IRecordAward[];
  // The raid's loot table: per item id, the bosses that drop it.
  drops: ReadonlyMap<number, number[]>;
}

// One person the report saw. `player` in a numbers row is their place in the record's list of players.
export interface IRecordPlayer {
  name: string;
  // The class as the site writes it ("Warrior"), or null when the report did not say.
  cls: string | null;
  characterId: string | null;
}

export interface IRecordRow {
  player: number;
  damage: number;
  dps: number;
  healing: number;
  hps: number;
  taken: number;
  // How often the player died in the fights that counted deaths, kills and wipes alike.
  deaths: number;
}

// The numbers of some fights: all of them, or one boss's.
export interface IRecordNumbers {
  fights: number;
  // How many of those fights the game's meter gave numbers for.
  metered: number;
  // How many of those fights the addon counted deaths for. At 0 the deaths are unknown and must not be shown.
  deathFights: number;
  rows: IRecordRow[];
}

export interface IRecordBoss {
  key: string;
  name: string;
  killed: boolean;
  tries: number;
  // How long the pull that killed the boss took. Null when it was not killed.
  killSeconds: number | null;
  // Every death in the boss's fights that counted deaths. Unknown when numbers.deathFights is 0.
  deaths: number;
  numbers: IRecordNumbers;
}

export interface IRecordLoot {
  itemId: number;
  itemName: string;
  playerName: string;
  characterId: string | null;
  cls: string | null;
  how: How;
  // The winner's own roll, where a roll decided.
  roll: number | null;
  rolls: { name: string; roll: number }[];
  bossKey: string | null;
  bossName: string | null;
  // False for what is not in the raid's loot table: crafting materials, recipes, crystals.
  gear: boolean;
}

export interface IRecord {
  hasReport: boolean;
  night: {
    killed: number;
    bosses: number;
    tries: number;
    // From the first pull to the last kill. Null when nothing was killed.
    seconds: number | null;
    items: number;
  };
  players: IRecordPlayer[];
  whole: IRecordNumbers;
  bosses: IRecordBoss[];
  loot: IRecordLoot[];
}
