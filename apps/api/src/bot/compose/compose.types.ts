import { type ICharacterRow } from "../../api/raids";
import { type IPlayer } from "../data/data.types";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";

/*
 * Turns one outbox row into the message to send. Loads what the builder needs; skips rows that have become
 * false (a raid gone, an offer closed) instead of sending stale news.
 */
export interface IOutboxRow {
  id: string;
  userId: string;
  kind: string;
  text: string;
  raidId: string | null;
  payload: Record<string, unknown>;
  attempts: number;
}

export type Composed = { message: IOutMessage } | { skip: string };

// What every kind's composer works from, loaded once per row.
export interface IComposeContext {
  row: IOutboxRow;
  // the player as they are in the community of the row's raid (or as they are overall when there is none)
  player: IPlayer;
  character: ICharacterRow | null;
  site: string;
  nowMs: number;
}

export type ComposeHandler = (
  context: IComposeContext
) => Composed | Promise<Composed>;
