import { cva } from "class-variance-authority";

// On a phone a roster scrolls sideways under its first column, which stays put so each row keeps its name.
const NAME_STAYS =
  "max-[640px]:[&_td]:whitespace-nowrap max-[640px]:[&_td:first-child]:sticky max-[640px]:[&_td:first-child]:left-0 max-[640px]:[&_td:first-child]:z-[1] max-[640px]:[&_td:first-child]:max-w-[42vw] max-[640px]:[&_td]:px-2 max-[640px]:[&_th]:px-2 max-[640px]:[&_td:first-child]:bg-page max-[640px]:[&_th:first-child]:sticky max-[640px]:[&_th:first-child]:left-0 max-[640px]:[&_th:first-child]:z-[1] max-[640px]:[&_th:first-child]:bg-page";

/*
 * On a phone the outer cells run to the edge and a heading keeps to one line; a table still too wide for the
 * screen scrolls sideways in its frame.
 */
const CELLS =
  "[&_td]:border-b [&_td]:border-hairline [&_td]:px-2.5 [&_td]:py-[11px] [&_td]:align-middle [&_td]:text-fg-soft [&_th]:border-b [&_th]:border-rule [&_th]:px-2.5 [&_th]:py-2 [&_th]:text-left [&_th]:text-[11px] [&_th]:font-extrabold [&_th]:tracking-[.16em] [&_th]:text-dim [&_th]:uppercase max-[640px]:[&_td:first-child]:pl-0 max-[640px]:[&_td:last-child]:pr-0 max-[640px]:[&_th:first-child]:pl-0 max-[640px]:[&_th:last-child]:pr-0 max-[640px]:[&_th]:whitespace-nowrap [&_tr:last-child_td]:border-b-0";

/**
 * Every table: small-caps headers and hairlines between rows. `roster` is a table of people whose rows open;
 * `plain` is the list; `even` is a list whose columns after the name are equally wide, so two of them line up. `size='lead'` is the large text of a table that is nearly empty. A table sits in a frame
 * of its own that scrolls sideways: on a phone no heading is cut and a roster keeps each cell on one line.
 */
/**
 * The frame round a table. `more` is one whose table runs on past its right edge: the page's own colour is laid over
 * that edge, so the table fades out there. (A mask would do the same but stops the class icons blending in.)
 */
export const tableFrameVariants = cva("relative", {
  variants: {
    more: {
      true: "after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-12 after:bg-linear-to-l after:from-page after:to-transparent after:content-['']",
      false: ""
    }
  },
  defaultVariants: { more: false }
});

/** What the table scrolls sideways in. */
export const tableScrollVariants = cva("overflow-x-auto");

export const tableVariants = cva("w-full border-collapse", {
  variants: {
    variant: {
      roster: `table-fixed max-[900px]:table-auto ${NAME_STAYS} [&_tbody_tr]:cursor-pointer [&_tbody_tr:focus-visible_td]:bg-panel [&_tbody_tr:hover_td]:bg-panel [&_td]:overflow-hidden [&_td]:text-ellipsis ${CELLS}`,
      plain: CELLS,
      // tables that sit beside or under one another and must line up: a name, an amount, then even columns
      even: `table-fixed [&_td:first-child]:overflow-hidden [&_td:first-child]:text-ellipsis [&_td:first-child]:whitespace-nowrap [&_th:first-child]:w-[28%] [&_th:not(:first-child)]:text-right [&_th:nth-child(2)]:w-[21%] ${CELLS}`
    },
    size: {
      md: "max-[800px]:text-[14px]",
      lead: "text-[17px] leading-[1.6] text-muted max-[800px]:text-[14px]"
    }
  },
  defaultVariants: { variant: "plain", size: "md" }
});

/** A row. `link` is one that opens something, with an arrow cell (`go`) at its end. */
export const tableRowVariants = cva("", {
  variants: {
    link: {
      true: "group cursor-pointer transition-colors duration-[120ms] hover:bg-panel focus-visible:bg-panel focus-visible:outline-none [&_b_a]:text-inherit [&_b_a]:no-underline",
      false: ""
    }
  },
  defaultVariants: { link: false }
});

/** A cell. `num` is a number column, `go` the arrow at the end of a row that opens, `wide` a column a phone drops. */
export const tableCellVariants = cva("", {
  variants: {
    num: {
      true: "text-right tabular-nums",
      false: ""
    },
    go: {
      true: "w-9 text-right text-dim [&_.ico]:size-4 [&_.ico]:transition-[transform,color] [&_.ico]:duration-150 group-hover:[&_.ico]:translate-x-[3px] group-hover:[&_.ico]:text-brass",
      false: ""
    },
    wide: {
      true: "max-[640px]:hidden",
      false: ""
    }
  },
  defaultVariants: { num: false, go: false, wide: false }
});

/** A dim note after the words of a cell. */
export const tableNoteVariants = cva("ml-2.5 text-[12.5px] text-dim");

/**
 * The button a heading is when its column sorts the table: the heading's own letters, and an arrow once the table
 * is sorted by it (`down` largest first, `up` smallest first). The arrow hangs past the letters, so a heading lines
 * up with its column whether or not the table is sorted by it.
 */
export const tableSortVariants = cva(
  "relative inline-flex cursor-pointer items-center border-0 bg-transparent p-0 [letter-spacing:inherit] text-inherit uppercase [font:inherit] hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg [&_.ico]:absolute [&_.ico]:size-3",
  {
    variants: {
      sort: {
        off: "[&_.ico]:invisible",
        down: "text-fg [&_.ico]:rotate-90",
        up: "text-fg [&_.ico]:-rotate-90"
      },
      // the arrow hangs after the letters of a text column and before those of a number column, towards the table
      num: {
        true: "[&_.ico]:right-full",
        false: "[&_.ico]:left-full"
      }
    },
    defaultVariants: { sort: "off", num: false }
  }
);

/** An amount with a thin bar under it: as wide as its cell for the largest in the column, shorter for the rest. */
export const tableAmountVariants = cva(
  "relative block pb-[5px] text-right font-semibold text-fg tabular-nums"
);

export const tableAmountBarVariants = cva(
  "absolute right-0 bottom-0 h-[2px] min-w-px rounded-full bg-rule-strong"
);
