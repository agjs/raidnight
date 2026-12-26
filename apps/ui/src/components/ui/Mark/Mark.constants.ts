export const MARK_BASE =
  "inline-flex items-center gap-[7px] text-[13px] text-muted whitespace-nowrap before:size-[7px] before:rounded-full before:bg-warn before:content-['']";

export const MARK_DOT = {
  g: "before:bg-ok",
  r: "before:bg-bad",
  n: "before:bg-dim",
  "": ""
} as const;
