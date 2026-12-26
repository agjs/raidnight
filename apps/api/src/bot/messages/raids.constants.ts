import type { IAnnounce } from "./raids.types";

// What the announcement says about the reader: only a pressed yes signs anyone up, usual hours shape the question.
export const ASK: Record<
  IAnnounce["standing"],
  { line: string; short: string }
> = {
  in: {
    line: "You said yes. Can't make it after all? Tap below.",
    short: "You said yes",
  },
  out: {
    line: "You said you can't make it. Changed? Tap below.",
    short: "You said you can't make it",
  },
  free: {
    line: "Your usual hours fit. Can you come?",
    short: "Your usual hours fit. Can you come?",
  },
  busy: {
    line: "It is outside your usual hours. Can you come anyway?",
    short: "Outside your usual hours. Can you come anyway?",
  },
};
