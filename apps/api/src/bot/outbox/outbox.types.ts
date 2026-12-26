import { type ITransport } from "../../clients/discord/discord-transport.types";

export interface IDeliveryDeps {
  transport: ITransport;
  site: string;
  now: () => number;
  dmChannels: Map<string, string>;
}

// What one delivery attempt came to. Only "sent" and "failed" and "skipped" end the row.
export type DeliveryOutcome =
  "sent" | "deferred" | "skipped" | "failed" | "retry";
