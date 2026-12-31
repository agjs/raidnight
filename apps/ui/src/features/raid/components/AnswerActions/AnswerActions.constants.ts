export const COPY = {
  cantMakeIt: "Can't make it",
  putMeBack: "Put me back in",
  canMakeIt: "I can make it",
  tentative: "Tentative",
  youAreIn: "You're in",
  youAreTentative: "You're tentative",
  youAreOut: "You said you can't make it",
  tentativeSaved: "You are signed up as tentative."
} as const;

/** The answer on record: its icon takes the answer's colour, the words stay plain. */
export const STATEMENT_ICON = {
  in: "tick",
  maybe: "help",
  out: "out"
} as const;

export const STATEMENT_CLASS = {
  in: "[&_.ico]:text-ok",
  maybe: "[&_.ico]:text-brass",
  out: "[&_.ico]:text-bad"
} as const;
