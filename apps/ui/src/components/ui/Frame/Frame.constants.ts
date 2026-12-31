export const FRAME_COPY = {
  pinned: "Pinned by a leader",
  you: "you",
  tentative: "?",
  tentativeTitle: "Tentative: might come"
} as const;

// `uf` and `lu-pin` stay as hooks: the lineup and attendance screens style frames and their pins by class.
export const FRAME_CLASS = {
  frame:
    "uf flex min-h-10 items-center gap-[9px] rounded-[7px] pl-[6px] pr-[10px] text-[color:var(--t,#fff)]",
  fill: "bg-[color-mix(in_srgb,var(--c)_72%,var(--color-page))]",
  text: "text-[14.5px] font-bold",
  pick: "w-full cursor-pointer text-left [font:inherit] hover:brightness-[1.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass [&[draggable=true]]:cursor-grab",
  noBorder: "border-0",
  tentative:
    "border border-dashed border-[color:var(--c)] bg-[color-mix(in_srgb,var(--c)_26%,var(--color-page))] text-fg",
  you: "shadow-[0_0_0_2px_var(--color-page),0_0_0_4px_var(--color-ivory)]",
  out: "border border-dashed border-rule-strong bg-none text-dim [&_.ri]:bg-card-raised [&_.ri]:text-dim",
  over: "outline-2 outline-offset-2 outline-brass",
  lifted: "cursor-grabbing opacity-[.35] [&[draggable=true]]:cursor-grabbing",
  role: "ri flex size-[26px] flex-none items-center justify-center rounded-full bg-[rgba(0,0,0,0.35)] text-white",
  name: "min-w-0 overflow-hidden text-ellipsis whitespace-nowrap",
  // the mark on a tentative frame: a brass question mark, explained by the row's heading and the frame's tooltip
  maybe:
    "ml-auto flex size-[22px] flex-none items-center justify-center rounded-full border border-brass text-[13px] font-extrabold text-brass [&+small]:ml-2",
  small: "ml-auto whitespace-nowrap text-[12.5px] font-semibold opacity-90",
  pin: "lu-pin ml-auto size-[7px] flex-none rotate-45 rounded-[1px] bg-brass [.lu-slot_.uf_small+&]:ml-1"
} as const;

// A place nobody has yet: the dashed outline of a frame. As a button it lights up, so a leader sees it can be filled.
export const OPEN_FRAME_CLASS = {
  frame:
    "flex min-h-10 items-center gap-[9px] rounded-[7px] border border-dashed border-rule-strong pr-2.5 pl-1.5 text-[13.5px] font-medium text-dim opacity-75 [.raid-s40_&]:min-h-[34px]",
  pick: "w-full cursor-pointer bg-transparent text-left [font:inherit] hover:border-brass hover:text-fg hover:opacity-100 focus-visible:border-brass focus-visible:text-fg focus-visible:opacity-100 focus-visible:outline-none",
  mark: "flex size-[26px] flex-none items-center justify-center rounded-full bg-card-raised text-dim [&>svg]:size-[15px]",
  label: "min-w-0 truncate"
} as const;
