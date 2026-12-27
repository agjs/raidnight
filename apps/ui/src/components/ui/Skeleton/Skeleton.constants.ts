import { cva } from "class-variance-authority";

export const SKELETON_COPY = { loading: "Loading" } as const;

/** The outline as a whole: it breathes slowly, and stands still for a player who asked for less motion. */
export const skeletonVariants = cva(
  "block w-full animate-[skeleton-breathe_2s_ease-in-out_infinite] motion-reduce:animate-none",
  {
    variants: {
      variant: {
        page: "",
        rows: "pt-1"
      }
    },
    defaultVariants: { variant: "page" }
  }
);

const BAR = "block max-w-full rounded-full bg-card-raised" as const;

export const SKELETON_CLASS = {
  // the heading of a page, where the painted heading puts it: the small line over it, the title, one sentence
  heading:
    "mb-[30px] flex min-h-[342px] flex-col items-start justify-end pb-[30px] max-[720px]:min-h-[192px]",
  cap: `${BAR} h-2 w-24`,
  title: `${BAR} mt-4 h-8 w-72 max-[720px]:h-7 max-[720px]:w-52`,
  sentence: `${BAR} mt-5 h-2.5 w-[26rem] opacity-70`,
  // a list: a face, a name, a line about it, and something at the far end
  row: "flex h-[54px] items-center gap-3.5 border-b border-hairline",
  face: "block size-7 flex-none rounded-full bg-card-raised",
  name: `${BAR} h-2.5`,
  about: `${BAR} h-2 opacity-60 max-[720px]:hidden`,
  end: `${BAR} ml-auto h-2 w-14 flex-none opacity-60`
} as const;

/** How long each row's two lines are, so the list does not look ruled. */
export const SKELETON_ROWS = [
  { name: "w-36", about: "w-56" },
  { name: "w-28", about: "w-72" },
  { name: "w-40", about: "w-48" },
  { name: "w-32", about: "w-64" },
  { name: "w-24", about: "w-52" }
] as const;
