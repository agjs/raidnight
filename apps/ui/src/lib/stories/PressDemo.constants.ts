/** How long the slow action of a story takes: long enough to watch the spinner. */
export const SLOW_MS = 2000;

export const PRESS_DEMO_COPY = {
  failed: "The server said no.",
  idle: "not pressed yet",
  pending: "under way",
  success: "done",
  error: "failed",
  ran: "Handler ran"
} as const;
