export const MARK_OPTIONS = [
  { id: "attended", label: "Attended" },
  { id: "late", label: "Late" },
  { id: "cancelled", label: "Cancelled in time" },
  { id: "no-show", label: "No-show" }
] as const;

export const ATTENDANCE_CLASS = {
  heading: "m-0 text-[22px] leading-[1.15]",
  dateLine: "my-[1em] text-[16px] text-muted [&_b]:text-fg",
  // three counts side by side, whatever the width
  counts: "grid max-w-[520px] grid-cols-[repeat(3,1fr)] gap-3 mb-[18px]",
  countLabel:
    "mb-1.5 text-[11px] font-extrabold tracking-[.12em] text-muted uppercase",
  count: "text-[32px] leading-none font-semibold tracking-[-0.04em] text-fg",
  explainer: "my-[1em] max-w-[680px] text-dim",
  rows: "mb-[18px]",
  // one player: the raid frame (`uf`) at a fixed width, where the answer came from, then the marks
  row: "relative flex min-h-[60px] w-full items-center gap-3 px-1 py-3 border-b border-hairline text-left text-fg-soft last:border-b-0 max-[800px]:flex-wrap [&_.uf]:w-[200px] [&_.uf]:flex-none max-[800px]:[&_.uf]:w-full",
  source: "block min-w-0 flex-1 m-0 text-[13px] text-dim"
} as const;

export const COPY = {
  headingPrefix: "Who showed up to",
  headingSuffix: "?",
  save: "Save attendance",
  attended: "Attended",
  noShow: "No-show",
  stillToMark: "Still to mark",
  explainer:
    "After the raid the bot asks each player; anyone who hasn't answered is left for you. Nobody logged this raid, so nothing was read from a log. Late counts as attended."
} as const;
