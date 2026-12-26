import { type IPlayer } from "../data/data.types";
import { type IHandlerDeps } from "./deps";
import { type IReply } from "../../clients/discord/discord-transport.types";

// What a button handler works from: the player who pressed, the clock, and the arguments of the custom_id.
export interface IButtonCall {
  player: IPlayer;
  deps: IHandlerDeps;
  nowMs: number;
  // when the message the button is on was sent, or null when that cannot be told
  pressedAt: number | null;
  first: string | undefined;
  second: string | undefined;
  third: string | undefined;
}

export type ButtonHandler = (call: IButtonCall) => IReply | Promise<IReply>;
