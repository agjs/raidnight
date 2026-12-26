import { cva } from "class-variance-authority";

/**
 * A section label in brass capitals. `gap` is the room under it, before what it names. `lead` is the room above it:
 * `section` opens a new section unless the label is the first thing in its parent, `always` opens one even then.
 */
export const capVariants = cva(
  "mx-0 text-[11px] font-extrabold tracking-[.18em] uppercase",
  {
    variants: {
      gap: {
        none: "mb-0",
        xs: "mb-1",
        sm: "mb-2",
        md: "mb-3"
      },
      lead: {
        none: "mt-0",
        sm: "mt-5",
        section: "mt-0 [&:not(:first-child)]:mt-8",
        always: "mt-8"
      },
      tone: {
        brass: "text-brass",
        soft: "text-fg-soft"
      }
    },
    defaultVariants: { gap: "none", lead: "none", tone: "brass" }
  }
);
