import type { ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type { cardVariants } from "./Card.constants";

export type CardTag = "section" | "div" | "aside";

export type ICardProps = Omit<
  ComponentPropsWithoutRef<"section">,
  "className" | "style"
> &
  VariantProps<typeof cardVariants> & {
    as?: CardTag;
  };
