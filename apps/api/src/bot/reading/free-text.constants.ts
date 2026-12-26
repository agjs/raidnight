export type { Reading } from "./reading.types";

/*
 * Typed free text in the DM. A model reads the message into one Reading (see reading.ts). The reading is
 * never saved: it is shown back as buttons, and only a press stores it, through the same handlers the
 * buttons already use. No model, a failed call, or "not understood" returns null and the bot shows buttons.
 */
export const MAX_RAIDS = 8;
