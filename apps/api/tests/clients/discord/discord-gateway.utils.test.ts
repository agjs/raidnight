import { describe, expect, test } from "bun:test";

import { heartbeatIntervalMs } from "../../../src/clients/discord/discord-gateway.utils";

describe("heartbeatIntervalMs", () => {
  test("uses the interval the gateway asks for", () => {
    expect(heartbeatIntervalMs({ heartbeat_interval: 41_250 })).toBe(41_250);
  });

  test("falls back to the usual interval when there is none or it is not a number", () => {
    expect(heartbeatIntervalMs({})).toBe(41_250);
    expect(heartbeatIntervalMs(null)).toBe(41_250);
    expect(heartbeatIntervalMs({ heartbeat_interval: "soon" })).toBe(41_250);
  });

  test("keeps a tiny or huge interval inside the range", () => {
    expect(heartbeatIntervalMs({ heartbeat_interval: 0 })).toBe(1000);
    expect(heartbeatIntervalMs({ heartbeat_interval: -5 })).toBe(1000);
    expect(heartbeatIntervalMs({ heartbeat_interval: 9_000_000 })).toBe(
      120_000
    );
  });
});
