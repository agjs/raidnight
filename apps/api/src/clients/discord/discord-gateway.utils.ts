import { fieldOf } from "../http/values.utils";

const DEFAULT_HEARTBEAT_MS = 41_250;
const MIN_HEARTBEAT_MS = 1000;
const MAX_HEARTBEAT_MS = 120_000;

/*
 * How often to send a heartbeat, from the gateway's hello. The value comes from the network, so it is kept inside a
 * sane range: a missing or broken one falls back to Discord's usual interval, and a tiny one cannot make a busy loop.
 */
export function heartbeatIntervalMs(hello: unknown): number {
  const asked = Number(fieldOf(hello, "heartbeat_interval"));

  return Number.isFinite(asked)
    ? Math.min(Math.max(asked, MIN_HEARTBEAT_MS), MAX_HEARTBEAT_MS)
    : DEFAULT_HEARTBEAT_MS;
}
