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

  if (!Number.isFinite(asked)) {
    return DEFAULT_HEARTBEAT_MS;
  }

  if (asked < MIN_HEARTBEAT_MS) {
    return MIN_HEARTBEAT_MS;
  }

  if (asked > MAX_HEARTBEAT_MS) {
    return MAX_HEARTBEAT_MS;
  }

  return asked;
}
