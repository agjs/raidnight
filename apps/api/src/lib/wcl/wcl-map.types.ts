/*
 * Pure: Warcraft Logs JSON in, our rows and decisions out. Nothing is saved here and nothing is guessed:
 * a name that matches two characters, or an encounter with no boss of ours, is left out and reported.
 */
export interface IFight {
  encounterId: number;
  name: string;
  kill: boolean;
  fightPercentage: number | null;
}

export interface IActor {
  id: number;
  name: string;
}

export interface IReportSummary {
  code: string;
  title: string;
  startTime: number;
  endTime: number;
  fights: IFight[];
  actors: IActor[];
}

export interface IRankedRow {
  encounterName: string;
  encounterId: number;
  name: string;
  rankPercent: number | null;
  amount: number | null;
}

export interface IRosterChar {
  id: string;
  firstName: string;
  surname: string;
}

export interface IBossRef {
  id: number;
  name: string;
  aliases: string[];
}

export interface IReportRef {
  code: string;
  startTime: number;
  endTime: number;
}

export interface ILogRow {
  bossId: number;
  characterId: string;
  kill: boolean;
  rankPercent: number | null;
  dps: number | null;
}
