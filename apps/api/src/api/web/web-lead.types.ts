export interface ILineUp {
  label: string;
  tanks: number;
  healers: number;
  damage: number;
}

/** The line-up sizes and the two texts the leaders keep for the community's messages. */
export interface ILineUpSettings {
  lineUps: ILineUp[];
  askAboutChanges: string;
  proposeTimes: string;
}

/** A player who has not answered for a raid, with whether their usual hours fit it. */
export interface IWaitingPlayer {
  userId: string;
  name: string;
  free: boolean;
}
