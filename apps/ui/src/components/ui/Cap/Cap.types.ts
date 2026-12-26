import type { ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type { capVariants } from "./Cap.constants";

export type CapTag = "div" | "h2" | "h3" | "span" | "p";

export type ICapProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "style"
> &
  VariantProps<typeof capVariants> & {
    /** The element to render; a heading when the label names a section. */
    as?: CapTag;
  };
