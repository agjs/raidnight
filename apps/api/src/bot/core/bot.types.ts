import type { createBot } from "./bot";
import { type IReadingLimiter } from "../reading/reading-limit.types";
import { type IReadingModel } from "../reading/reading-model.types";
import { type ITransport } from "../../clients/discord/discord-transport.types";

/*
 * The Discord bot's entry point: one inbound event in, one reply out. The transport is injected, so
 * the tests drive the same code with the recording fake.
 */
export interface IBotOptions {
  transport: ITransport;
  site: string;
  now?: () => number;
  reader?: IReadingModel | null;
  limiter?: IReadingLimiter;
}

export type Bot = ReturnType<typeof createBot>;
