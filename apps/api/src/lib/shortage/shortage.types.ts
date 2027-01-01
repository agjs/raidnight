import { type Group } from "../roles/roles.types";

export interface IBossNeed {
  name: string;
  needs: Record<Group, number>;
}

export interface IOpenPlace {
  boss: string;
  group: Group;
  short: number;
}

/** How many more players of one group a raid needs, at its shortest boss. */
export interface IMissing {
  group: Group;
  count: number;
}

export interface IShortage {
  level: "none" | "playable" | "critical";
  open: IOpenPlace[];
  playing: number;
  size: number;
  summary: string;
}
