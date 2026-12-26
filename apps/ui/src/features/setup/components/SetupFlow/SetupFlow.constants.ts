export const TOTAL_STEPS = 3;

export const STEP_TITLES = [
  "Your character",
  "When can you raid?",
  "How Raid Night works"
] as const;

/** The painting over each step. */
export const STEP_ART = [
  "setup-character",
  "setup-times",
  "setup-how"
] as const;

export const COPY = {
  anotherCharacter: "Another character",
  addCharacter: "Add a character",
  stepPrefix: "Step",
  stepSuffix: "of 3",
  addFirstName: "Add a first name to continue."
} as const;
