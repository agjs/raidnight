export const ITEM_LINK_COPY = {
  open: "Open in the item database"
} as const;

/** The two places the link sits: a quiet line that ends a tooltip, and a small mark in the corner of a card. */
export const ITEM_LINK_CLASS = {
  line: "mt-2.5 block border-t border-hairline pt-2 text-[12.5px] text-fg-soft underline-offset-2 hover:text-fg hover:underline",
  mark: "-my-1.5 -mr-1.5 ml-auto inline-flex size-8 flex-none items-center justify-center rounded-[8px] text-dim hover:bg-card-raised hover:text-fg [&_.ico]:size-[15px] [&_.ico]:-rotate-45"
} as const;
