export const COPY = {
  same: "Same line-up as the boss before.",
  heading: "Changes before this boss"
} as const;

export const CHANGE_MARK = {
  in: { sign: "+", tone: "text-ok" },
  out: { sign: "−", tone: "text-bad" },
  switch: { sign: "⇄", tone: "text-warn" }
} as const;
