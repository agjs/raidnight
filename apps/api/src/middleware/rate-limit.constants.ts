export const MINUTE = 60_000;

// Pruning old counters is cheap, so it runs at most this often.
export const SWEEP_INTERVAL_MS = 5 * MINUTE;

export const READ_METHODS: readonly string[] = ["GET", "HEAD"];

export const SENSITIVE = [
  /^\/api\/auth\//,
  /^\/api\/communities$/,
  /^\/api\/communities\/[^/]+\/requests$/,
  /^\/api\/join\//,
];
