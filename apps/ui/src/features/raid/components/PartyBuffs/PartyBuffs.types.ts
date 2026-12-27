import type { IPartyEffect, IRosterPlayer } from "@/lib/raid/Raid.types";

export interface IPartyBuffsProps {
  effects: IPartyEffect[];
  /** The members of the party, by id. */
  members: string[];
  players: IRosterPlayer[];
}
