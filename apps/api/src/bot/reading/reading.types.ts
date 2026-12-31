/*
 * Reading typed DM text into one structured answer. Pure: the prompt, the tool schema and the validation.
 * The model may only pick one of the answers the buttons already produce. Anything else, or anything that
 * fails validation, is "not understood". Nothing is saved from here; the bot shows the reading as buttons.
 */
export type Reading =
  | { kind: "standing"; raidId: string; answer: "in" | "out" | "maybe" }
  | {
      kind: "availability";
      date: string;
      from: number | null;
      until: number | null;
    } // minutes of that day, on the quarter hour (1350 is 22:30); from/until null: not free that day
  | { kind: "command"; name: string }
  | { kind: "not_understood" };

export interface IReadingContext {
  timeZone: string;
  nowMs: number;
  weekDates: string[]; // the dates left this week, YYYY-MM-DD in the player's zone
  raids: { id: string; name: string; when: string }[]; // upcoming planned raids, no player names
  today: string; // readable, e.g. "Thursday 24 December 2026, 10:00"
}
