import { type Reading } from "./reading.types";

export const TOOL_NAME = "record_reading";

export const MAX_TEXT = 400;

export const NOT_UNDERSTOOD: Reading = { kind: "not_understood" };

// The kinds of answer the model may record. The values are the ones in the tool schema.
export const READING_KIND = {
  standing: "standing",
  availability: "availability",
  command: "command",
  notUnderstood: "not_understood",
} as const;
